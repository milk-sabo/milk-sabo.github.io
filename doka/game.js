const rtc = new WebRTCManager();

let selectedClassId = 'warrior';
let myPlayerId = null;

// Authoritative Game State (Host manages, Clients render)
let state = {
  started: false,
  turn: 1,
  maxTurns: 25,
  activeIdx: 0,
  phase: 'LOBBY', // PRE_ROLL, MOVING, TILE_EVENT, COMBAT, PVP_REWARD, GAME_OVER
  stepsLeft: 0,
  prevTileId: null,
  doubleDiceActive: false,
  players: [], // { id, name, classId, color, isBot, tileId, hp, maxHp, mp, maxMp, atk, def, mg, spd, lv, exp, gold, items[], downTurns }
  townOwners: {}, // tileId -> { ownerId, level }
  combat: null, // { type: 'pve'|'pvp', aId, bId, enemy, tileId, isTownRaid, picks: {}, log: [] }
  pvpReward: null, // { winnerId, loserId }
  logs: []
};

// ---------------- LOBBY INIT ----------------
function initLobbyUI() {
  const grid = document.getElementById('class-select-grid');
  grid.innerHTML = Object.values(CLASSES).map((c) => `
    <div class="class-card ${c.id === selectedClassId ? 'selected' : ''}" data-id="${c.id}">
      <div class="icon">${c.icon}</div>
      <div class="cname">${c.name.split(' ')[0]}</div>
      <div class="cstats">HP:${c.hp} MP:${c.mp}<br>ATK:${c.atk} MG:${c.mg} SPD:${c.spd}<br><b>${c.skillName}</b></div>
    </div>
  `).join('');

  grid.querySelectorAll('.class-card').forEach((el) => {
    el.onclick = () => {
      selectedClassId = el.dataset.id;
      grid.querySelectorAll('.class-card').forEach((x) => x.classList.remove('selected'));
      el.classList.add('selected');
    };
  });

  document.getElementById('btn-create-room').onclick = () => {
    state.maxTurns = Number(document.getElementById('max-turns-select').value);
    rtc.createRoom();
  };

  document.getElementById('btn-join-room').onclick = () => {
    const code = document.getElementById('room-code-input').value.trim();
    if (!code) return alert('กรุณาใส่รหัสห้อง');
    rtc.joinRoom(code);
  };

  document.getElementById('btn-add-bot').onclick = () => {
    if (!rtc.isHost || state.players.length >= 4) return;
    const botClasses = Object.keys(CLASSES);
    const botCls = botClasses[state.players.length % botClasses.length];
    const botId = `bot_${Date.now()}_${state.players.length}`;
    addPlayerToState(botId, `AI-${CLASSES[botCls].name.split(' ')[0]}`, botCls, true);
    broadcastState();
  };

  document.getElementById('btn-start-game').onclick = () => {
    if (!rtc.isHost) return;
    if (state.players.length < 2) return alert('ต้องมีผู้เล่นอย่างน้อย 2 คน (เพิ่ม AI Bot ได้)');
    startGameHost();
  };

  document.getElementById('btn-send-chat').onclick = sendChat;
  document.getElementById('chat-input').onkeydown = (e) => { if (e.key === 'Enter') sendChat(); };
  document.getElementById('btn-close-shop').onclick = () => sendAction({ type: 'CLOSE_SHOP' });

  setupCanvasClick();
}

function getMyName() {
  return document.getElementById('player-name').value.trim() || `Hero-${Math.floor(100 + Math.random() * 900)}`;
}

function addPlayerToState(id, name, classId, isBot = false) {
  if (state.players.find((p) => p.id === id)) return;
  const c = CLASSES[classId] || CLASSES.warrior;
  const idx = state.players.length;
  state.players.push({
    id, name, classId: c.id, isBot,
    color: PLAYER_COLORS[idx % 4],
    tileId: 0,
    hp: c.hp, maxHp: c.hp,
    mp: c.mp, maxMp: c.mp,
    atk: c.atk, def: c.def, mg: c.mg, spd: c.spd,
    lv: 1, exp: 0,
    gold: 500,
    gearValue: 0,
    items: ['potion'],
    downTurns: 0
  });
}

// ---------------- WEBRTC CALLBACKS ----------------
rtc.onStatus = (txt) => { document.getElementById('lobby-status').innerText = txt; };
rtc.onReady = (id) => { myPlayerId = id; };

rtc.onRoomJoined = (roomCode, isHost) => {
  document.getElementById('connect-controls').classList.add('hidden');
  document.getElementById('room-info-panel').classList.remove('hidden');
  document.getElementById('display-room-code').innerText = roomCode;
  document.getElementById('role-badge').innerText = isHost ? 'HOST' : 'CLIENT';

  if (isHost) {
    addPlayerToState(myPlayerId, getMyName(), selectedClassId, false);
    document.getElementById('btn-add-bot').classList.remove('hidden');
    document.getElementById('btn-start-game').classList.remove('hidden');
    renderLobbyPlayers();
  }
};

rtc.onPeerConnected = (peerId) => {
  if (rtc.isHost) {
    rtc.onStatus(`เชื่อมต่อ P2P กับผู้เล่น ${peerId} สำเร็จ`);
  } else {
    rtc.onStatus('เชื่อมต่อ P2P กับ Host สำเร็จ! กำลังส่งข้อมูลตัวละคร...');
    rtc.sendToHost({
      type: 'HELLO',
      name: getMyName(),
      classId: selectedClassId
    });
  }
};

rtc.onPeerDisconnected = (peerId) => {
  if (rtc.isHost) {
    const p = state.players.find((x) => x.id === peerId);
    if (p && state.started) {
      p.isBot = true;
      p.name = `${p.name} (Bot)`;
      addLog(`⚠️ ${p.name} หลุดการเชื่อมต่อ ระบบส่งให้ AI คุมแทน`);
      broadcastState();
    } else if (!state.started) {
      state.players = state.players.filter((x) => x.id !== peerId);
      broadcastState();
    }
  }
};

rtc.onDataMessage = (fromPeerId, msg) => {
  if (msg.type === 'CHAT') {
    appendChat(msg.sender, msg.text);
    if (rtc.isHost) rtc.broadcast(msg); // relay to other peers
    return;
  }

  if (!rtc.isHost) {
    if (msg.type === 'STATE_SYNC') {
      state = msg.state;
      if (state.started && !document.getElementById('game-screen').classList.contains('active')) {
        switchToGameScreen();
      }
      renderAll();
    }
    return;
  }

  // HOST HANDLES CLIENT ACTIONS
  if (msg.type === 'HELLO') {
    if (state.players.length >= 4 || state.started) return;
    addPlayerToState(fromPeerId, msg.name, msg.classId, false);
    broadcastState();
  } else if (msg.type === 'ACTION') {
    handlePlayerActionHost(fromPeerId, msg.action);
  }
};

function sendAction(action) {
  if (rtc.isHost) {
    handlePlayerActionHost(myPlayerId, action);
  } else {
    rtc.sendToHost({ type: 'ACTION', action });
  }
}

function sendChat() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  const me = state.players.find((p) => p.id === myPlayerId);
  const payload = { type: 'CHAT', sender: me ? me.name : 'Player', text };
  appendChat(payload.sender, payload.text);
  if (rtc.isHost) rtc.broadcast(payload);
  else rtc.sendToHost(payload);
}

function appendChat(sender, text) {
  const box = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = 'log-entry';
  div.innerHTML = `<strong>${escapeHtml(sender)}:</strong> ${escapeHtml(text)}`;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (m) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

// ---------------- GAME ENGINE (HOST) ----------------
function broadcastState() {
  if (!rtc.isHost) return;
  rtc.broadcast({ type: 'STATE_SYNC', state });
  renderAll();
}

function addLog(text) {
  state.logs.push(text);
  if (state.logs.length > 40) state.logs.shift();
}

function startGameHost() {
  state.started = true;
  state.turn = 1;
  state.activeIdx = 0;
  state.phase = 'PRE_ROLL';
  addLog(`🎮 เกมเริ่มต้น! เป้าหมาย: รวยที่สุดใน ${state.maxTurns} เทิร์น`);
  switchToGameScreen();
  broadcastState();
  scheduleBotIfNeeded();
}

function switchToGameScreen() {
  document.getElementById('lobby-screen').classList.remove('active');
  document.getElementById('game-screen').classList.add('active');
}

function getActivePlayer() {
  return state.players[state.activeIdx];
}

function handlePlayerActionHost(playerId, action) {
  const active = getActivePlayer();

  // PvP combat allows non-active player (defender) to submit pick
  if (action.type === 'COMBAT_PICK' && state.phase === 'COMBAT' && state.combat) {
    resolveCombatPickHost(playerId, action.move);
    return;
  }

  if (!active || active.id !== playerId) return;

  if (action.type === 'USE_ITEM' && state.phase === 'PRE_ROLL') {
    useItemHost(active, action.itemId);
  }
  else if (action.type === 'ROLL_DICE' && state.phase === 'PRE_ROLL') {
    const d1 = 1 + Math.floor(Math.random() * 6);
    const d2 = state.doubleDiceActive ? (1 + Math.floor(Math.random() * 6)) : 0;
    const total = d1 + d2;
    state.doubleDiceActive = false;
    state.stepsLeft = total;
    state.prevTileId = null;
    state.phase = 'MOVING';
    addLog(`🎲 ${active.name} ทอยได้ ${total}${d2 ? ` (${d1}+${d2})` : ''} ก้าว`);
    broadcastState();
    scheduleBotIfNeeded();
  }
  else if (action.type === 'MOVE_STEP' && state.phase === 'MOVING') {
    const valid = getValidNextTiles(active.tileId, state.prevTileId);
    if (!valid.includes(action.tileId)) return;

    state.prevTileId = active.tileId;
    active.tileId = action.tileId;
    state.stepsLeft -= 1;

    if (state.stepsLeft === 0) {
      triggerTileLandingHost(active);
    } else {
      broadcastState();
      scheduleBotIfNeeded();
    }
  }
  else if (action.type === 'BUY_ITEM' && state.phase === 'TILE_EVENT') {
    const item = ITEMS[action.itemId];
    if (!item || active.gold < item.price) return;
    active.gold -= item.price;
    if (item.type === 'gear') {
      active[item.stat] += item.val;
      active.gearValue += item.price;
      addLog(`⚔️ ${active.name} ซื้อ ${item.name} (+${item.val} ${item.stat.toUpperCase()})`);
    } else {
      if (active.items.length < 5) {
        active.items.push(item.id);
        addLog(`🎒 ${active.name} ซื้อ ${item.name}`);
      } else {
        active.gold += item.price;
      }
    }
    broadcastState();
  }
  else if (action.type === 'CLOSE_SHOP' && state.phase === 'TILE_EVENT') {
    endTurnHost();
  }
  else if (action.type === 'TOWN_ACTION' && state.phase === 'TILE_EVENT') {
    handleTownActionHost(active, action.choice);
  }
  else if (action.type === 'PVP_CHALLENGE' && state.phase === 'TILE_EVENT') {
    if (action.fight) {
      const target = state.players.find((p) => p.id === action.targetId);
      if (target) startPvpCombatHost(active, target);
    } else {
      triggerTileEventOnlyHost(active);
    }
  }
  else if (action.type === 'PVP_REWARD' && state.phase === 'PVP_REWARD') {
    applyPvpRewardHost(action.choice);
  }
}

function getValidNextTiles(tileId, prevTileId) {
  const neighbors = MAP_TILES[tileId].neighbors;
  const filtered = neighbors.filter((n) => n !== prevTileId);
  return filtered.length > 0 ? filtered : neighbors;
}

function useItemHost(p, itemId) {
  const idx = p.items.indexOf(itemId);
  if (idx === -1) return;
  p.items.splice(idx, 1);

  if (itemId === 'potion') {
    p.hp = Math.min(p.maxHp, p.hp + 50);
    addLog(`🧪 ${p.name} ใช้ยาฟื้นฟู (+50 HP)`);
  } else if (itemId === 'double_dice') {
    state.doubleDiceActive = true;
    addLog(`🎲 ${p.name} ใช้ลูกเต๋าคู่!`);
  } else if (itemId === 'warp_wing') {
    p.tileId = 0;
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    addLog(`🪽 ${p.name} วาร์ปกลับปราสาทหลวงและฟื้นฟูพลังเต็ม!`);
    endTurnHost();
    return;
  }
  broadcastState();
}

function triggerTileLandingHost(p) {
  // Check PvP opportunity first (not safe on Royal Castle)
  if (p.tileId !== 0) {
    const others = state.players.filter((o) => o.id !== p.id && o.tileId === p.tileId && o.downTurns === 0);
    if (others.length > 0) {
      state.phase = 'TILE_EVENT';
      state.pendingPvpTargetId = others[0].id;
      broadcastState();
      scheduleBotIfNeeded();
      return;
    }
  }
  triggerTileEventOnlyHost(p);
}

function triggerTileEventOnlyHost(p) {
  state.pendingPvpTargetId = null;
  const tile = MAP_TILES[p.tileId];
  state.phase = 'TILE_EVENT';

  if (tile.type === 'castle') {
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    p.gold += 150;
    addLog(`🏰 ${p.name} พักที่ปราสาทหลวง ฟื้นฟูเต็ม & รับเบี้ยเลี้ยง 150G`);
    endTurnHost();
  }
  else if (tile.type === 'shrine') {
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    p.gold += 200;
    addLog(`⛩️ ${p.name} เยือน ${tile.name} ฟื้นฟูพลังเต็ม + รับพร 200G`);
    endTurnHost();
  }
  else if (tile.type === 'loot') {
    const roll = Math.random();
    if (roll < 0.45) {
      const g = 200 + Math.floor(Math.random() * 250);
      p.gold += g;
      addLog(`💰 ${p.name} พบสมบัติที่ ${tile.name} ได้รับ ${g}G!`);
    } else if (roll < 0.8 && p.items.length < 5) {
      const pool = ['potion', 'double_dice', 'warp_wing'];
      const got = pool[Math.floor(Math.random() * pool.length)];
      p.items.push(got);
      addLog(`🎁 ${p.name} ได้รับไอเทม ${ITEMS[got].name}!`);
    } else {
      const dmg = Math.min(p.hp - 1, 20);
      p.hp -= dmg;
      addLog(`💥 ${p.name} เหยียบกับดักที่ ${tile.name} เสีย ${dmg} HP!`);
    }
    endTurnHost();
  }
  else if (tile.type === 'shop') {
    addLog(`🛒 ${p.name} แวะ ${tile.name}`);
    broadcastState();
    scheduleBotIfNeeded();
  }
  else if (tile.type === 'town') {
    const ownerInfo = state.townOwners[tile.id];
    if (!ownerInfo) {
      addLog(`🛡️ ${p.name} ท้าชิงเมือง ${tile.name} กับอัศวินพิทักษ์เมือง!`);
      startPveCombatHost(p, { ...MONSTERS.guardian }, tile.id, true);
    } else {
      broadcastState();
      scheduleBotIfNeeded();
    }
  }
  else if (tile.type === 'boss') {
    addLog(`😈 ${p.name} บุกปราสาทจอมมาร!`);
    startPveCombatHost(p, { ...MONSTERS.boss, isBoss: true }, tile.id, false);
  }
  else {
    // plains, forest, mountain, swamp
    const pool = (tile.type === 'plains' || tile.type === 'forest') ? MONSTERS.low : MONSTERS.mid;
    const base = pool[Math.floor(Math.random() * pool.length)];
    addLog(`👾 ${p.name} พบ ${base.name} ที่ ${tile.name}!`);
    startPveCombatHost(p, { ...base }, tile.id, false);
  }
}

function handleTownActionHost(p, choice) {
  const tile = MAP_TILES[p.tileId];
  const info = state.townOwners[tile.id];
  if (!info) return endTurnHost();

  if (info.ownerId === p.id) {
    if (choice === 'upgrade' && p.gold >= 400) {
      p.gold -= 400;
      info.level += 1;
      addLog(`🏙️ ${p.name} อัปเกรด ${tile.name} เป็น Lv.${info.level}!`);
    } else {
      p.hp = Math.min(p.maxHp, p.hp + 30);
      addLog(`🏡 ${p.name} พักผ่อนในเมืองของตนเอง (+30 HP)`);
    }
    endTurnHost();
  } else {
    const toll = 120 * info.level;
    if (choice === 'pay') {
      const paid = Math.min(p.gold, toll);
      p.gold -= paid;
      const owner = state.players.find((x) => x.id === info.ownerId);
      if (owner) owner.gold += paid;
      addLog(`💸 ${p.name} จ่ายค่าผ่านทาง ${paid}G ให้ ${owner ? owner.name : 'เจ้าของเมือง'}`);
      endTurnHost();
    } else if (choice === 'raid') {
      addLog(`⚔️ ${p.name} บุกยึด ${tile.name}!`);
      const guard = { ...MONSTERS.guardian, hp: 105 + info.level * 20, atk: 18 + info.level * 2 };
      startPveCombatHost(p, guard, tile.id, true);
    }
  }
}

// ---------------- DOKAPON COMBAT ----------------
function startPveCombatHost(player, enemy, tileId, isTownRaid) {
  state.phase = 'COMBAT';
  enemy.maxHp = enemy.hp;
  state.combat = {
    type: 'pve',
    aId: player.id,
    bId: null,
    enemy,
    tileId,
    isTownRaid,
    picks: {},
    log: [`การต่อสู้ระหว่าง ${player.name} กับ ${enemy.name} เริ่มขึ้น!`]
  };
  broadcastState();
  scheduleBotIfNeeded();
}

function startPvpCombatHost(p1, p2) {
  state.phase = 'COMBAT';
  state.combat = {
    type: 'pvp',
    aId: p1.id,
    bId: p2.id,
    enemy: null,
    tileId: p1.tileId,
    isTownRaid: false,
    picks: {},
    log: [`⚔️ ศึก PvP! ${p1.name} ท้าประลอง ${p2.name}!`]
  };
  broadcastState();
  scheduleBotIfNeeded();
}

function pickMonsterMove(enemy) {
  const r = Math.random();
  if (r < 0.45) return 'attack';
  if (r < 0.68) return 'strike';
  if (r < 0.85) return 'defend';
  return 'counter';
}

function resolveCombatPickHost(playerId, move) {
  const c = state.combat;
  if (!c) return;
  if (playerId !== c.aId && playerId !== c.bId) return;
  c.picks[playerId] = move;

  if (c.type === 'pve') {
    c.picks.enemy = pickMonsterMove(c.enemy);
    executeCombatRoundHost();
  } else if (c.picks[c.aId] && c.picks[c.bId]) {
    executeCombatRoundHost();
  } else {
    broadcastState();
  }
}

function executeCombatRoundHost() {
  const c = state.combat;
  const pA = state.players.find((p) => p.id === c.aId);
  const pB = c.type === 'pvp' ? state.players.find((p) => p.id === c.bId) : c.enemy;
  const moveA = c.picks[c.aId];
  const moveB = c.type === 'pvp' ? c.picks[c.bId] : c.picks.enemy;
  c.picks = {};

  // Flee check
  if (moveA === 'flee') {
    if (Math.random() < 0.55) {
      addLog(`💨 ${pA.name} หลบหนีจากการต่อสู้ได้สำเร็จ!`);
      state.combat = null;
      endTurnHost();
      return;
    } else {
      c.log.push(`${pA.name} พยายามหนีแต่ไม่สำเร็จ!`);
    }
  }

  const res = computeRoundClash(pA, moveA, pB, moveB);
  c.log.push(...res.lines);
  if (c.log.length > 8) c.log = c.log.slice(-8);

  // Check outcomes
  if (pB.hp <= 0) {
    pB.hp = 0;
    if (c.type === 'pve') {
      pA.gold += pB.gold;
      gainExp(pA, pB.exp);
      addLog(`🏆 ${pA.name} ชนะ ${pB.name}! ได้ ${pB.gold}G`);
      if (c.isTownRaid) {
        if (!state.townOwners[c.tileId]) state.townOwners[c.tileId] = { ownerId: pA.id, level: 1 };
        else state.townOwners[c.tileId].ownerId = pA.id;
        addLog(`🚩 ${pA.name} ยึดครอง ${MAP_TILES[c.tileId].name} สำเร็จ!`);
      }
      if (pB.isBoss) {
        pA.gearValue += 1500;
        addLog(`👑 ${pA.name} ปราบจอมมารสำเร็จ! ได้รับมงกุฎแห่งตำนาน (+1,500 มูลค่า)!`);
      }
      state.combat = null;
      endTurnHost();
    } else {
      // PvP Winner A
      handlePvpKnockoutHost(pA, pB);
    }
    return;
  }

  if (pA.hp <= 0) {
    if (c.type === 'pve') {
      knockoutPlayerHost(pA);
      state.combat = null;
      endTurnHost();
    } else {
      handlePvpKnockoutHost(pB, pA);
    }
    return;
  }

  broadcastState();
  scheduleBotIfNeeded();
}

function computeRoundClash(a, mA, b, mB) {
  const lines = [];
  const applySingle = (atkUnit, atkMove, defUnit, defMove) => {
    const cls = atkUnit.classId ? CLASSES[atkUnit.classId] : null;

    if (atkMove === 'defend') {
      atkUnit.mp = Math.min(atkUnit.maxMp || 99, (atkUnit.mp || 0) + 8);
      lines.push(`🛡️ ${atkUnit.name} ตั้งรับ (+8 MP)`);
      return;
    }
    if (atkMove === 'counter') {
      if (defMove === 'strike') {
        const refl = Math.max(12, Math.round(defUnit.atk * 1.9));
        defUnit.hp -= refl;
        lines.push(`⚡ ${atkUnit.name} ใช้ Counter สะท้อน Strike ใส่ ${defUnit.name} ${refl} ดาเมจ!`);
      } else {
        lines.push(`🔄 ${atkUnit.name} ตั้งท่า Counter (พลาดเป้า)`);
      }
      return;
    }
    if (atkMove === 'strike' && defMove === 'counter') {
      lines.push(`💥 ท่า Strike ของ ${atkUnit.name} ถูก Counter สวนกลับ!`);
      return;
    }

    let dmg = 0;
    if (atkMove === 'skill' && cls && atkUnit.mp >= cls.skillCost) {
      atkUnit.mp -= cls.skillCost;
      if (cls.id === 'warrior') dmg = Math.round(atkUnit.atk * 1.7 - defUnit.def * 0.5);
      else if (cls.id === 'mage') dmg = Math.round(atkUnit.mg * 1.8 - defUnit.mg * 0.25);
      else if (cls.id === 'thief') {
        dmg = Math.round(atkUnit.atk * 1.3 - defUnit.def * 0.4);
        const steal = Math.min(defUnit.gold || 0, 120);
        if (steal > 0) { defUnit.gold -= steal; atkUnit.gold += steal; lines.push(`💰 ขโมย ${steal}G!`); }
      }
      else if (cls.id === 'cleric') {
        dmg = Math.round(atkUnit.mg * 1.3 - defUnit.def * 0.3);
        atkUnit.hp = Math.min(atkUnit.maxHp, atkUnit.hp + 25);
        lines.push(`✨ ${atkUnit.name} ฮีลตนเอง +25 HP`);
      }
    } else if (atkMove === 'strike') {
      dmg = Math.round(atkUnit.atk * 2.0 - defUnit.def * 0.4);
    } else {
      dmg = Math.round(atkUnit.atk * 1.2 - defUnit.def * 0.5);
    }

    if (defMove === 'defend') dmg = Math.round(dmg * 0.4);
    if (defMove === 'counter') dmg = Math.round(dmg * 1.2);
    dmg = Math.max(5, dmg);

    defUnit.hp -= dmg;
    lines.push(`⚔️ ${atkUnit.name} (${atkMove}) ทำดาเมจ ${dmg} ใส่ ${defUnit.name}`);
  };

  if ((a.spd || 10) >= (b.spd || 10)) {
    applySingle(a, mA, b, mB);
    if (b.hp > 0) applySingle(b, mB, a, mA);
  } else {
    applySingle(b, mB, a, mA);
    if (a.hp > 0) applySingle(a, mA, b, mB);
  }
  return { lines };
}

function gainExp(p, exp) {
  p.exp += exp;
  const req = p.lv * 60;
  if (p.exp >= req) {
    p.exp -= req;
    p.lv += 1;
    p.maxHp += 15; p.hp = p.maxHp;
    p.maxMp += 5; p.mp = p.maxMp;
    p.atk += 3; p.def += 2; p.mg += 3; p.spd += 1;
    addLog(`🌟 ${p.name} เลเวลอัปเป็น Lv.${p.lv}!`);
  }
}

function knockoutPlayerHost(p) {
  const lost = Math.round(p.gold * 0.2);
  p.gold -= lost;
  p.hp = 0;
  p.downTurns = 1;
  p.tileId = 0;
  addLog(`💀 ${p.name} พ่ายแพ้! เสียทอง ${lost}G และถูกส่งกลับปราสาท (พัก 1 เทิร์น)`);
}

function handlePvpKnockoutHost(winner, loser) {
  knockoutPlayerHost(loser);
  state.combat = null;
  state.phase = 'PVP_REWARD';
  state.pvpReward = { winnerId: winner.id, loserId: loser.id };
  addLog(`🏆 ${winner.name} ชนะการประลอง PvP เหนือ ${loser.name}!`);
  broadcastState();
  scheduleBotIfNeeded();
}

function applyPvpRewardHost(choice) {
  const { winnerId, loserId } = state.pvpReward;
  const w = state.players.find((p) => p.id === winnerId);
  const l = state.players.find((p) => p.id === loserId);

  if (choice === 'gold') {
    const steal = Math.round(l.gold * 0.35);
    l.gold -= steal;
    w.gold += steal;
    addLog(`💰 ${w.name} ยึดทอง ${steal}G จาก ${l.name}!`);
  } else if (choice === 'item' && l.items.length > 0) {
    const it = l.items.pop();
    if (w.items.length < 5) w.items.push(it);
    addLog(`🎒 ${w.name} แย่งชิงไอเทม ${ITEMS[it].name} จาก ${l.name}!`);
  } else if (choice === 'town') {
    const townEntry = Object.entries(state.townOwners).find(([, info]) => info.ownerId === l.id);
    if (townEntry) {
      townEntry[1].ownerId = w.id;
      addLog(`🚩 ${w.name} ยึดเมือง ${MAP_TILES[townEntry[0]].name} จาก ${l.name}!`);
    }
  }
  state.pvpReward = null;
  endTurnHost();
}

function endTurnHost() {
  state.combat = null;
  state.pendingPvpTargetId = null;
  state.activeIdx = (state.activeIdx + 1) % state.players.length;

  if (state.activeIdx === 0) {
    state.turn += 1;
    // Every 3 turns, collect Town Taxes
    if (state.turn % 3 === 0 && state.turn <= state.maxTurns) {
      Object.entries(state.townOwners).forEach(([tid, info]) => {
        const owner = state.players.find((p) => p.id === info.ownerId);
        if (owner) {
          const tax = 150 * info.level;
          owner.gold += tax;
        }
      });
      addLog(`👑 วันเก็บภาษี (Turn ${state.turn})! เจ้าของเมืองได้รับรายได้เข้าคลัง`);
    }

    if (state.turn > state.maxTurns) {
      state.phase = 'GAME_OVER';
      addLog('🏁 จบเกมแล้ว! กำลังคำนวณทรัพย์สินรวม...');
      broadcastState();
      return;
    }
  }

  const nextP = getActivePlayer();
  if (nextP.downTurns > 0) {
    nextP.downTurns -= 1;
    nextP.hp = nextP.maxHp;
    nextP.mp = nextP.maxMp;
    addLog(`🩹 ${nextP.name} ฟื้นคืนชีพที่ปราสาทหลวงแล้ว (ข้ามเทิร์นนี้)`);
    endTurnHost();
    return;
  }

  state.phase = 'PRE_ROLL';
  broadcastState();
  scheduleBotIfNeeded();
}

// ---------------- AI BOT DRIVER ----------------
function scheduleBotIfNeeded() {
  if (!rtc.isHost || state.phase === 'GAME_OVER') return;

  // Check if PvP defender is a bot
  if (state.phase === 'COMBAT' && state.combat && state.combat.type === 'pvp') {
    const pB = state.players.find((p) => p.id === state.combat.bId);
    if (pB && pB.isBot && !state.combat.picks[pB.id]) {
      setTimeout(() => resolveCombatPickHost(pB.id, pickMonsterMove(pB)), 550);
    }
  }

  const active = getActivePlayer();
  if (!active || !active.isBot) return;

  setTimeout(() => {
    if (state.phase === 'PRE_ROLL') {
      handlePlayerActionHost(active.id, { type: 'ROLL_DICE' });
    } else if (state.phase === 'MOVING') {
      const valid = getValidNextTiles(active.tileId, state.prevTileId);
      const pick = valid[Math.floor(Math.random() * valid.length)];
      handlePlayerActionHost(active.id, { type: 'MOVE_STEP', tileId: pick });
    } else if (state.phase === 'TILE_EVENT') {
      if (state.pendingPvpTargetId) {
        handlePlayerActionHost(active.id, { type: 'PVP_CHALLENGE', fight: Math.random() < 0.5, targetId: state.pendingPvpTargetId });
      } else if (MAP_TILES[active.tileId].type === 'shop') {
        handlePlayerActionHost(active.id, { type: 'CLOSE_SHOP' });
      } else if (MAP_TILES[active.tileId].type === 'town') {
        const info = state.townOwners[active.tileId];
        if (info && info.ownerId === active.id) {
          handlePlayerActionHost(active.id, { type: 'TOWN_ACTION', choice: active.gold >= 400 ? 'upgrade' : 'rest' });
        } else {
          handlePlayerActionHost(active.id, { type: 'TOWN_ACTION', choice: 'pay' });
        }
      }
    } else if (state.phase === 'COMBAT' && state.combat && !state.combat.picks[active.id]) {
      const cls = CLASSES[active.classId];
      const canSkill = active.mp >= cls.skillCost;
      const move = canSkill && Math.random() < 0.4 ? 'skill' : pickMonsterMove(active);
      resolveCombatPickHost(active.id, move);
    } else if (state.phase === 'PVP_REWARD') {
      handlePlayerActionHost(active.id, { type: 'PVP_REWARD', choice: 'gold' });
    }
  }, 600);
}

// ---------------- RENDERING ----------------
function renderLobbyPlayers() {
  const list = document.getElementById('lobby-players-list');
  list.innerHTML = state.players.map((p) => {
    const c = CLASSES[p.classId];
    return `<div class="lobby-player-item" style="border-color:${p.color}">
      ${c.icon} <strong>${escapeHtml(p.name)}</strong> (${c.name.split(' ')[0]}) ${p.isBot ? '🤖' : ''}
    </div>`;
  }).join('');
}

function getNetWorth(p) {
  let townsVal = 0;
  Object.entries(state.townOwners).forEach(([tid, info]) => {
    if (info.ownerId === p.id) {
      townsVal += (MAP_TILES[tid].value || 800) + (info.level - 1) * 500;
    }
  });
  return p.gold + p.gearValue + townsVal;
}

function renderAll() {
  if (!state.started) {
    renderLobbyPlayers();
    return;
  }

  document.getElementById('turn-badge').innerText = `Turn ${Math.min(state.turn, state.maxTurns)} / ${state.maxTurns}`;
  const active = getActivePlayer();
  document.getElementById('phase-badge').innerText = active ? `เทิร์นของ: ${active.name}` : '';

  renderHud();
  renderBoard();
  renderActionPanel();
  renderLogs();
  renderModals();
}

function renderHud() {
  const hud = document.getElementById('players-hud');
  hud.innerHTML = state.players.map((p, i) => {
    const c = CLASSES[p.classId];
    const hpPct = Math.max(0, Math.round((p.hp / p.maxHp) * 100));
    const mpPct = Math.max(0, Math.round((p.mp / p.maxMp) * 100));
    const towns = Object.values(state.townOwners).filter((t) => t.ownerId === p.id).length;

    return `
      <div class="hud-card ${i === state.activeIdx ? 'active-turn' : ''}" style="border-left: 5px solid ${p.color}">
        <div class="hud-top">
          <span>${c.icon} ${escapeHtml(p.name)} ${p.id === myPlayerId ? '(คุณ)' : ''}</span>
          <span>Lv.${p.lv}</span>
        </div>
        <div>HP: ${p.hp}/${p.maxHp}</div>
        <div class="bar-bg"><div class="bar-hp" style="width:${hpPct}%"></div></div>
        <div>MP: ${p.mp}/${p.maxMp}</div>
        <div class="bar-bg"><div class="bar-mp" style="width:${mpPct}%"></div></div>
        <div class="hud-stats">
          <span>💰 ${p.gold}G</span>
          <span>🏰 ${towns} เมือง</span>
          <span>💎 รวม ${getNetWorth(p)}G</span>
        </div>
        <div class="hud-stats">
          <span>ATK:${p.atk} DEF:${p.def} MG:${p.mg} SPD:${p.spd}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderBoard() {
  const canvas = document.getElementById('board-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw Edges
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 5;
  MAP_TILES.forEach((tile) => {
    const a = getTileXY(tile);
    tile.neighbors.forEach((nid) => {
      if (nid > tile.id) {
        const b = getTileXY(MAP_TILES[nid]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    });
  });

  const active = getActivePlayer();
  const validMoves = (state.phase === 'MOVING' && active && active.id === myPlayerId)
    ? getValidNextTiles(active.tileId, state.prevTileId)
    : [];

  const typeStyle = {
    castle:   { bg: '#eab308', icon: '🏰' },
    town:     { bg: '#0284c7', icon: '🏘️' },
    shop:     { bg: '#16a34a', icon: '🛒' },
    shrine:   { bg: '#a855f7', icon: '⛩️' },
    loot:     { bg: '#ea580c', icon: '🎁' },
    boss:     { bg: '#dc2626', icon: '😈' },
    plains:   { bg: '#334155', icon: '🌿' },
    forest:   { bg: '#14532d', icon: '🌲' },
    mountain: { bg: '#475569', icon: '⛰️' },
    swamp:    { bg: '#3f3f46', icon: '☠️' }
  };

  // Draw Tiles
  MAP_TILES.forEach((tile) => {
    const { x, y } = getTileXY(tile);
    const st = typeStyle[tile.type] || typeStyle.plains;
    const isValid = validMoves.includes(tile.id);

    if (isValid) {
      ctx.beginPath();
      ctx.arc(x, y, 27, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fillStyle = st.bg;
    ctx.fill();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Town Owner Ring
    if (tile.type === 'town' && state.townOwners[tile.id]) {
      const owner = state.players.find((p) => p.id === state.townOwners[tile.id].ownerId);
      if (owner) {
        ctx.beginPath();
        ctx.arc(x, y, 23, 0, Math.PI * 2);
        ctx.strokeStyle = owner.color;
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }

    ctx.font = '16px Segoe UI';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.icon, x, y);

    ctx.font = '10px Segoe UI';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(tile.name, x, y + 30);
  });

  // Draw Player Tokens
  MAP_TILES.forEach((tile) => {
    const here = state.players.filter((p) => p.tileId === tile.id);
    if (here.length === 0) return;
    const { x, y } = getTileXY(tile);

    here.forEach((p, idx) => {
      const angle = (idx / Math.max(1, here.length)) * Math.PI * 2;
      const ox = here.length > 1 ? Math.cos(angle) * 14 : 0;
      const oy = here.length > 1 ? Math.sin(angle) * 14 - 12 : -18;

      ctx.beginPath();
      ctx.arc(x + ox, y + oy, 11, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '12px Segoe UI';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(CLASSES[p.classId].icon, x + ox, y + oy + 1);
    });
  });
}

function setupCanvasClick() {
  const canvas = document.getElementById('board-canvas');
  canvas.onclick = (e) => {
    if (state.phase !== 'MOVING') return;
    const active = getActivePlayer();
    if (!active || active.id !== myPlayerId) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const valid = getValidNextTiles(active.tileId, state.prevTileId);
    for (const tid of valid) {
      const { x, y } = getTileXY(MAP_TILES[tid]);
      if (Math.hypot(mx - x, my - y) <= 28) {
        sendAction({ type: 'MOVE_STEP', tileId: tid });
        break;
      }
    }
  };
}

function renderActionPanel() {
  const panel = document.getElementById('action-panel');
  const active = getActivePlayer();
  if (!active) return;

  const isMyTurn = active.id === myPlayerId;
  if (!isMyTurn) {
    panel.innerHTML = `<span>⏳ กำลังรอ <strong>${escapeHtml(active.name)}</strong> ดำเนินการ...</span>`;
    return;
  }

  if (state.phase === 'PRE_ROLL') {
    const itemBtns = active.items.map((id) =>
      `<button class="btn secondary small" onclick="sendAction({type:'USE_ITEM', itemId:'${id}'})">ใช้ ${ITEMS[id].name}</button>`
    ).join('');
    panel.innerHTML = `
      <div><strong>ตาของคุณแล้ว!</strong> เลือกใช้ไอเทมหรือทอยลูกเต๋า</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${itemBtns}
        <button class="btn primary" onclick="sendAction({type:'ROLL_DICE'})">🎲 ทอยลูกเต๋า</button>
      </div>
    `;
  }
  else if (state.phase === 'MOVING') {
    const valid = getValidNextTiles(active.tileId, state.prevTileId);
    const btns = valid.map((tid) =>
      `<button class="btn secondary small" onclick="sendAction({type:'MOVE_STEP', tileId:${tid}})">ไป ${MAP_TILES[tid].name}</button>`
    ).join('');
    panel.innerHTML = `
      <div><strong>เหลืออีก ${state.stepsLeft} ก้าว</strong> (คลิกช่องสีทองบนแผนที่ หรือกดปุ่ม)</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">${btns}</div>
    `;
  }
  else if (state.phase === 'TILE_EVENT') {
    if (state.pendingPvpTargetId) {
      const target = state.players.find((p) => p.id === state.pendingPvpTargetId);
      panel.innerHTML = `
        <div>พบผู้เล่น <strong>${escapeHtml(target.name)}</strong> ในช่องเดียวกัน!</div>
        <div style="display:flex;gap:8px;">
          <button class="btn danger" onclick="sendAction({type:'PVP_CHALLENGE', fight:true, targetId:'${target.id}'})">⚔️ ท้าสู้ PvP!</button>
          <button class="btn secondary" onclick="sendAction({type:'PVP_CHALLENGE', fight:false})">ผ่านไปอย่างสงบ</button>
        </div>
      `;
    } else if (MAP_TILES[active.tileId].type === 'town') {
      const tile = MAP_TILES[active.tileId];
      const info = state.townOwners[tile.id];
      if (info && info.ownerId === active.id) {
        panel.innerHTML = `
          <div>🏡 คุณเป็นเจ้าของ <strong>${tile.name} (Lv.${info.level})</strong></div>
          <div style="display:flex;gap:8px;">
            <button class="btn primary" ${active.gold < 400 ? 'disabled' : ''} onclick="sendAction({type:'TOWN_ACTION', choice:'upgrade'})">อัปเกรด (400G)</button>
            <button class="btn secondary" onclick="sendAction({type:'TOWN_ACTION', choice:'rest'})">พักผ่อน (+30 HP)</button>
          </div>
        `;
      } else if (info) {
        const toll = 120 * info.level;
        panel.innerHTML = `
          <div>⚠️ เมือง <strong>${tile.name}</strong> มีเจ้าของแล้ว!</div>
          <div style="display:flex;gap:8px;">
            <button class="btn secondary" onclick="sendAction({type:'TOWN_ACTION', choice:'pay'})">จ่ายค่าผ่านทาง (${toll}G)</button>
            <button class="btn danger" onclick="sendAction({type:'TOWN_ACTION', choice:'raid'})">⚔️ บุกยึดเมือง!</button>
          </div>
        `;
      }
    }
  }
}

function renderLogs() {
  const box = document.getElementById('game-log');
  box.innerHTML = state.logs.map((l) => `<div class="log-entry">${escapeHtml(l)}</div>`).join('');
  box.scrollTop = box.scrollHeight;
}

function renderModals() {
  const active = getActivePlayer();
  const isMyTurn = active && active.id === myPlayerId;

  // Shop Modal
  const shopModal = document.getElementById('shop-modal');
  if (state.phase === 'TILE_EVENT' && !state.pendingPvpTargetId && isMyTurn && MAP_TILES[active.tileId].type === 'shop') {
    shopModal.classList.remove('hidden');
    document.getElementById('shop-gold-display').innerText = `เงินของคุณ: ${active.gold}G`;
    document.getElementById('shop-items-list').innerHTML = Object.values(ITEMS).map((it) => `
      <div class="shop-item">
        <div><strong>${it.name}</strong><br><small style="color:#94a3b8">${it.desc}</small></div>
        <button class="btn primary small" ${active.gold < it.price ? 'disabled' : ''} onclick="sendAction({type:'BUY_ITEM', itemId:'${it.id}'})">${it.price}G</button>
      </div>
    `).join('');
  } else {
    shopModal.classList.add('hidden');
  }

  // Combat Modal
  const combatModal = document.getElementById('combat-modal');
  if (state.phase === 'COMBAT' && state.combat) {
    combatModal.classList.remove('hidden');
    const c = state.combat;
    const pA = state.players.find((p) => p.id === c.aId);
    const pB = c.type === 'pvp' ? state.players.find((p) => p.id === c.bId) : c.enemy;

    document.getElementById('combat-left').innerHTML = `
      <div style="font-size:2rem">${CLASSES[pA.classId].icon}</div>
      <strong>${escapeHtml(pA.name)}</strong><br>
      HP: ${pA.hp}/${pA.maxHp} | MP: ${pA.mp}/${pA.maxMp}
    `;
    document.getElementById('combat-right').innerHTML = `
      <div style="font-size:2rem">${c.type === 'pvp' ? CLASSES[pB.classId].icon : pB.icon}</div>
      <strong>${escapeHtml(pB.name)}</strong><br>
      HP: ${pB.hp}/${pB.maxHp}
    `;
    document.getElementById('combat-log').innerHTML = c.log.map((l) => `<div>${escapeHtml(l)}</div>`).join('');

    const actionsEl = document.getElementById('combat-actions');
    const amInCombat = (myPlayerId === c.aId || myPlayerId === c.bId);
    if (amInCombat && !c.picks[myPlayerId]) {
      const me = state.players.find((p) => p.id === myPlayerId);
      const cls = CLASSES[me.classId];
      actionsEl.innerHTML = `
        <button class="btn primary" onclick="sendAction({type:'COMBAT_PICK', move:'attack'})">⚔️ Attack</button>
        <button class="btn danger" onclick="sendAction({type:'COMBAT_PICK', move:'strike'})">💥 Strike (2x)</button>
        <button class="btn secondary" ${me.mp < cls.skillCost ? 'disabled' : ''} onclick="sendAction({type:'COMBAT_PICK', move:'skill'})">✨ ${cls.skillName} (${cls.skillCost}MP)</button>
        <button class="btn secondary" onclick="sendAction({type:'COMBAT_PICK', move:'defend'})">🛡️ Defend (+MP)</button>
        <button class="btn primary" onclick="sendAction({type:'COMBAT_PICK', move:'counter'})">⚡ Counter (สวน Strike)</button>
        ${c.type === 'pve' ? `<button class="btn danger" onclick="sendAction({type:'COMBAT_PICK', move:'flee'})">💨 หนี</button>` : ''}
      `;
    } else {
      actionsEl.innerHTML = `<div style="grid-column:span 3;text-align:center;color:#94a3b8;">⏳ รออีกฝ่ายเลือกท่าต่อสู้...</div>`;
    }
  } else {
    combatModal.classList.add('hidden');
  }

  // PvP Reward Modal
  const rewModal = document.getElementById('pvp-reward-modal');
  if (state.phase === 'PVP_REWARD' && state.pvpReward && state.pvpReward.winnerId === myPlayerId) {
    rewModal.classList.remove('hidden');
    const loser = state.players.find((p) => p.id === state.pvpReward.loserId);
    const hasTown = Object.values(state.townOwners).some((t) => t.ownerId === loser.id);
    document.getElementById('pvp-reward-desc').innerText = `คุณเอาชนะ ${loser.name} ได้แล้ว เลือกสิ่งที่ต้องการแย่งชิง:`;
    document.getElementById('pvp-reward-options').innerHTML = `
      <button class="btn primary" onclick="sendAction({type:'PVP_REWARD', choice:'gold'})">💰 ขโมยทอง 35% (${Math.round(loser.gold * 0.35)}G)</button>
      <button class="btn secondary" ${loser.items.length === 0 ? 'disabled' : ''} onclick="sendAction({type:'PVP_REWARD', choice:'item'})">🎒 ขโมยไอเทม 1 ชิ้น</button>
      <button class="btn danger" ${!hasTown ? 'disabled' : ''} onclick="sendAction({type:'PVP_REWARD', choice:'town'})">🚩 ยึดเมือง 1 แห่ง</button>
    `;
  } else {
    rewModal.classList.add('hidden');
  }

  // Game Over Modal
  const overModal = document.getElementById('gameover-modal');
  if (state.phase === 'GAME_OVER') {
    overModal.classList.remove('hidden');
    const sorted = [...state.players].sort((a, b) => getNetWorth(b) - getNetWorth(a));
    document.getElementById('gameover-rankings').innerHTML = sorted.map((p, idx) => `
      <div class="shop-item" style="border-left: 4px solid ${p.color}">
        <div><strong>อันดับ ${idx + 1}: ${CLASSES[p.classId].icon} ${escapeHtml(p.name)}</strong></div>
        <div style="color:#facc15;font-weight:bold;">${getNetWorth(p)} G</div>
      </div>
    `).join('');
  }
}

// BOOTSTRAP
initLobbyUI();
rtc.connectSignaling();