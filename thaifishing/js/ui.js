// ==========================================
// UI, SHOP, SKILLS, MAP, FISHOPEDIA & BOOTSTRAP
// ==========================================

let currentShopTab = 'gear';
let currentDexFilter = 'all';
let inspectedRegionId = 'central';

function updateHUD() {
  const map = getMap();
  const rod = UPGRADE_TABLES.rod[state.rodLv - 1];
  const boat = BOATS[state.boatLv] || BOATS[0];
  const eff = getEffectiveGear();
  const diff = getDiff();

  document.getElementById('hudMapName').textContent = map.shortName;
  document.getElementById('hudMoney').textContent = state.money.toLocaleString();
  document.getElementById('hudLevel').textContent = state.level;

  const reqExp = expToNext(state.level);
  const expPct = Math.min(100, Math.round((state.exp / reqExp) * 100));
  document.getElementById('hudExpFill').style.width = expPct + '%';

  document.getElementById('hudDexCount').textContent = Object.keys(state.collection).length;
  document.getElementById('hudDexTotal').textContent = FISH_DB.length;
  document.getElementById('modalDexCount').textContent = Object.keys(state.collection).length;
  document.getElementById('modalDexTotal').textContent = FISH_DB.length;

  document.getElementById('hudRod').textContent = `Lv.${state.rodLv}${state.rodPlus > 0 ? `+${state.rodPlus}` : ''} (${rod.name})`;
  document.getElementById('hudReel').textContent = `Lv.${state.reelLv}${state.reelPlus > 0 ? `+${state.reelPlus}` : ''}`;
  document.getElementById('hudLine').textContent = `Lv.${state.lineLv}${state.linePlus > 0 ? `+${state.linePlus}` : ''} (${eff.lineLabelKg} กก.)`;
  document.getElementById('hudBoat').textContent = boat.name;
  document.getElementById('hudBait').textContent = BAITS[state.selectedBait].name;

  const apexBtn = document.getElementById('btnApexMode');
  apexBtn.className = 'apex-toggle-btn';
  if (state.level < DIFFICULTIES[1].reqLv) {
    apexBtn.textContent = `🔒 โหมดท้าทาย (Lv.${DIFFICULTIES[1].reqLv})`;
  } else {
    apexBtn.textContent = `${diff.label} ▾`;
    if (diff.id > 0) apexBtn.classList.add(`diff-${diff.id}`);
  }

  const buffWrap = document.getElementById('activeBuffList');
  buffWrap.innerHTML = '';
  if (state.buffs.chum > 0) buffWrap.innerHTML += `<div class="active-buff-pill">🧪 หัวเชื้อ (${state.buffs.chum})</div>`;
  if (state.buffs.tonic > 0) buffWrap.innerHTML += `<div class="active-buff-pill">✨ น้ำยาทอง (${state.buffs.tonic})</div>`;
  if (state.buffs.masterElixir > 0) buffWrap.innerHTML += `<div class="active-buff-pill">🔥 ยาเซียน (${state.buffs.masterElixir})</div>`;
  if (state.buffs.shockLeader > 0) buffWrap.innerHTML += `<div class="active-buff-pill">🛡️ กันขาด (${state.buffs.shockLeader})</div>`;

  document.getElementById('saveInfoLv').textContent = `Lv.${state.level}`;
  document.getElementById('saveInfoExp').textContent = `${state.exp}/${reqExp} EXP`;
  document.getElementById('saveInfoApex').textContent = `${state.apexCaught || 0} ตัว (ทมิฬ ${state.mythicCaught || 0})`;
    const verEl = document.getElementById('saveInfoVersion');
  if (verEl && typeof GAME_VERSION !== 'undefined') {
    verEl.textContent = GAME_VERSION;
  }

  const sel = document.getElementById('baitSelect');
  sel.innerHTML = '';
  Object.values(BAITS).forEach(b => {
    const qty = state.baits[b.id] || 0;
    const opt = document.createElement('option');
    opt.value = b.id;
    if (b.id === 'bread') {
      opt.textContent = `${b.name} (ไม่จำกัด)`;
    } else if (b.reusable) {
      opt.textContent = `${b.name} ${qty > 0 ? '(มีแล้ว)' : '(ยังไม่ซื้อ)'}`;
      if (qty <= 0) opt.disabled = true;
    } else {
      opt.textContent = `${b.name} (เหลือ ${qty})`;
      if (qty <= 0) opt.disabled = true;
    }
    if (b.id === state.selectedBait) opt.selected = true;
    sel.appendChild(opt);
  });

  const curBait = BAITS[state.selectedBait];
  if (curBait.id === 'bread') document.getElementById('baitStockLabel').textContent = 'ไม่จำกัด';
  else if (curBait.reusable) document.getElementById('baitStockLabel').textContent = 'ใช้ได้ถาวร';
  else document.getElementById('baitStockLabel').textContent = `เหลือ ${state.baits[curBait.id] || 0} ชิ้น`;

  const slider = document.getElementById('depthSlider');
  slider.max = map.maxDepth;
  if (state.targetDepth > map.maxDepth) state.targetDepth = +(map.maxDepth * 0.5).toFixed(1);
  slider.value = state.targetDepth;
  updateDepthLabels();
}

function onBaitChange() {
  state.selectedBait = document.getElementById('baitSelect').value;
  saveGame();
  updateHUD();
}

function onDepthChange() {
  state.targetDepth = parseFloat(document.getElementById('depthSlider').value);
  saveGame();
  updateDepthLabels();
}

function updateDepthLabels() {
  const map = getMap();
  const d = state.targetDepth;
  document.getElementById('depthValueText').textContent = `${d.toFixed(1)} ม.`;
  const ratio = d / map.maxDepth;
  let zone = 'กลางน้ำ';
  if (ratio <= 0.3) zone = 'ผิวน้ำ';
  else if (ratio >= 0.7) zone = 'หน้าดิน / น้ำลึก';
  document.getElementById('depthZoneText').textContent = zone;
}

function openModal(id) {
  if (id === 'mapModal') {
    inspectedRegionId = state.currentMap;
    renderMapModal();
  }
  if (id === 'shopModal') renderShopModal();
  if (id === 'fishModal') renderFishModal();
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function selectRegion(element) {
  const regionId = element.getAttribute('data-region');
  inspectedRegionId = regionId;
  element.parentNode.appendChild(element);
  renderMapModal();
}

function selectRegionById(regionId) {
  const el = document.querySelector(`.region[data-region="${regionId}"]`);
  if (el) selectRegion(el);
}

function renderMapModal() {
  document.querySelectorAll('#mapModal .region').forEach(el => {
    const rid = el.getAttribute('data-region');
    el.classList.remove('active', 'locked');
    if (!state.unlockedMaps.includes(rid)) el.classList.add('locked');
    if (rid === inspectedRegionId) {
      el.classList.add('active');
      el.parentNode.appendChild(el);
    }
  });

  const chipsWrap = document.getElementById('regionChips');
  chipsWrap.innerHTML = '';
  MAPS.forEach(m => {
    const unlocked = state.unlockedMaps.includes(m.id);
    const btn = document.createElement('button');
    btn.className = 'chip-btn' + (m.id === inspectedRegionId ? ' selected' : '');
    btn.textContent = `${unlocked ? '' : '🔒 '}${m.shortName}${m.id === state.currentMap ? ' 📍' : ''}`;
    btn.onclick = () => selectRegionById(m.id);
    chipsWrap.appendChild(btn);
  });

  const m = MAPS.find(x => x.id === inspectedRegionId) || MAPS[0];
  const unlocked = state.unlockedMaps.includes(m.id);
  const isCurrent = state.currentMap === m.id;

  document.getElementById('mapStatusBox').innerHTML = `
    <h3 style="margin:0; font-size:1.05rem; color:#fff;">${m.name} ${isCurrent ? '✅' : ''}</h3>
    <p style="margin:0; font-size:0.8rem; color:var(--muted); line-height:1.45;">${m.desc}</p>
    <div>
      <span class="tag">🌊 ความลึกสูงสุด: ${m.maxDepth} ม.</span>
      <span class="tag">❓ ออกสำรวจด้วยตัวเองเพื่อค้นหาสัตว์น้ำในภาคนี้</span>
    </div>
    <div style="margin-top:4px;">
      ${unlocked
        ? `<button class="btn-action" style="width:100%;" ${isCurrent ? 'disabled' : ''} onclick="selectMap('${m.id}')">${isCurrent ? 'กำลังตกปลาอยู่ในภาคนี้' : '⛵ เดินทางไปตกปลาที่นี่'}</button>`
        : `<button class="btn-action gold" style="width:100%;" ${state.money < m.unlockCost ? 'disabled' : ''} onclick="unlockMap('${m.id}')">🔓 ปลดล็อคพื้นที่ (${m.unlockCost.toLocaleString()} ฿)</button>`
      }
    </div>
  `;
}

function selectMap(mapId) {
  if (gamePhase !== 'IDLE') { alert('กรุณาเก็บเบ็ดก่อนย้ายหมาย!'); return; }
  state.currentMap = mapId;
  state.targetDepth = +(getMap().maxDepth * 0.4).toFixed(1);
  saveGame();
  updateHUD();
  closeModal('mapModal');
  setStatus(`เดินทางมาถึง "${getMap().shortName}" แล้ว!`);
}

function unlockMap(mapId) {
  const m = MAPS.find(x => x.id === mapId);
  if (state.money >= m.unlockCost) {
    state.money -= m.unlockCost;
    state.unlockedMaps.push(mapId);
    playSound('win');
    selectMap(mapId);
  }
}

function switchShopTab(tab, btn) {
  currentShopTab = tab;
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderShopModal();
}

function renderShopModal() {
  // Ensure 5th shop tab ("🎓 ฝึกวิชา") exists in shopModal tabs dynamically
  const shopTabs = document.querySelector('#shopModal .tabs');
  if (shopTabs && !shopTabs.querySelector('[data-tab="skills"]')) {
    const skillTabBtn = document.createElement('button');
    skillTabBtn.className = 'tab-btn';
    skillTabBtn.setAttribute('data-tab', 'skills');
    skillTabBtn.textContent = '🎓 ฝึกวิชา';
    skillTabBtn.onclick = function() { switchShopTab('skills', this); };
    shopTabs.appendChild(skillTabBtn);
  }

  const body = document.getElementById('shopContent');
  body.innerHTML = '';

  if (currentShopTab === 'gear') {
    const categories = [
      { key: 'rod', lvKey: 'rodLv', plusKey: 'rodPlus', icon: '🎣', title: 'คันเบ็ด', plusDesc: 'ลดแรงตึงสาย +7.5% ต่อขั้น' },
      { key: 'reel', lvKey: 'reelLv', plusKey: 'reelPlus', icon: '⚙️', title: 'รอกตกปลา', plusDesc: 'ม้วนสายเร็วขึ้น +7.5% ต่อขั้น' },
      { key: 'line', lvKey: 'lineLv', plusKey: 'linePlus', icon: '🧵', title: 'สายเอ็น', plusDesc: 'เพิ่มความทนแรงดึง +8.5% ต่อขั้น' }
    ];

    categories.forEach(cat => {
      const curLv = state[cat.lvKey];
      const curPlus = state[cat.plusKey] || 0;
      const table = UPGRADE_TABLES[cat.key];
      const curItem = table[curLv - 1];
      const nextItem = table[curLv];

      const card = document.createElement('div');
      card.className = 'card' + (curLv >= table.length ? ' plus-card' : '');

      if (nextItem) {
        card.innerHTML = `
          <div class="card-info">
            <h3>${cat.icon} ${cat.title} (Lv.${curLv}/${table.length}) - ${curItem.name}</h3>
            <p>${curItem.desc}</p>
            <p style="color:var(--accent); margin-top:4px;">ขั้นถัดไป: <strong>${nextItem.name}</strong> (${nextItem.desc})</p>
          </div>
          <div>
            <button class="btn-action gold" ${state.money < nextItem.cost ? 'disabled' : ''} onclick="upgradeGear('${cat.key}', '${cat.lvKey}')">อัพเกรด ${nextItem.cost.toLocaleString()} ฿</button>
          </div>
        `;
      } else {
        const maxPlus = 20;
        const plusCost = getPlusCost(curPlus);
        const reqLv = getPlusReqLevel(curPlus);
        const canAfford = state.money >= plusCost && state.level >= reqLv;

        card.innerHTML = `
          <div class="card-info">
            <h3>${cat.icon} ${cat.title} (Lv.5 ${curPlus > 0 ? `<span style="color:var(--gold)">+${curPlus}</span>` : ''}) - ${curItem.name}</h3>
            <p style="color:var(--green);">ตีบวกเกินขีดจำกัดได้สูงสุด <strong>+20</strong> เพื่อพิชิตโหมดนรกใต้สมุทร!</p>
            ${curPlus < maxPlus
              ? `<p style="color:#fde047; margin-top:4px;">ตีบวก +${curPlus + 1}: ${cat.plusDesc} (ต้องการผู้เล่น <strong>Lv.${reqLv}</strong>)</p>`
              : `<p style="color:var(--gold); margin-top:4px;">🏆 ตีบวกถึงระดับสูงสุด +20 แล้ว!</p>`
            }
          </div>
          <div>
            ${curPlus < maxPlus
              ? `<button class="btn-action purple" ${!canAfford ? 'disabled' : ''} onclick="plusGear('${cat.plusKey}')">${state.level < reqLv ? `ต้อง Lv.${reqLv}` : `ตีบวก +${curPlus + 1} (${plusCost.toLocaleString()} ฿)`}</button>`
              : `<button class="btn-action" disabled>MAX +20</button>`
            }
          </div>
        `;
      }
      body.appendChild(card);
    });
  } else if (currentShopTab === 'bait') {
    Object.values(BAITS).forEach(b => {
      if (b.id === 'bread') return;
      const owned = state.baits[b.id] || 0;
      const isOwnedPerm = b.reusable && owned > 0;
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-info">
          <h3>🪱 ${b.name} ${b.reusable ? '(ใช้ได้ถาวร)' : `(มีอยู่: ${owned})`}</h3>
          <p>${b.desc}</p>
        </div>
        <div>
          ${isOwnedPerm
            ? `<button class="btn-action" disabled>มีแล้ว</button>`
            : `<button class="btn-action gold" ${state.money < b.price ? 'disabled' : ''} onclick="buyBait('${b.id}')">ซื้อ ${b.qtyPerBuy > 1 ? b.qtyPerBuy + ' ชิ้น ' : ''}${b.price} ฿</button>`
          }
        </div>
      `;
      body.appendChild(card);
    });
  } else if (currentShopTab === 'consumables') {
    CONSUMABLES.forEach(item => {
      const curQty = state.buffs[item.id] || 0;
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-info">
          <h3>${item.icon} ${item.name} <span style="color:var(--accent); font-size:0.82rem;">(มีอยู่: ${curQty})</span></h3>
          <p>${item.desc}</p>
        </div>
        <div>
          <button class="btn-action gold" ${state.money < item.price ? 'disabled' : ''} onclick="buyConsumable('${item.id}')">ซื้อ ${item.price.toLocaleString()} ฿</button>
        </div>
      `;
      body.appendChild(card);
    });

    const boxCard = document.createElement('div');
    boxCard.className = 'card plus-card';
    boxCard.innerHTML = `
      <div class="card-info">
        <h3>🎁 กล่องสุ่มเสบียงเซียน</h3>
        <p>เปิดลุ้นรับไอเทมช่วยล่า เหยื่อพรีเมียม หรือโบนัส EXP / เงินรางวัล!</p>
      </div>
      <div>
        <button class="btn-action purple" ${state.money < 900 ? 'disabled' : ''} onclick="buyMysteryBox(900, false)">สุ่มเปิด 900 ฿</button>
      </div>
    `;
    body.appendChild(boxCard);

    const vipCard = document.createElement('div');
    vipCard.className = 'card plus-card';
    vipCard.innerHTML = `
      <div class="card-info">
        <h3>💎 หีบสมบัติเจ้าสมุทร VIP</h3>
        <p>หีบระดับมหาเศรษฐี! ลุ้นรับสายกันขาดยกชุด ยาชูกำลังเซียน EXP ก้อนโต หรือแจ็คพอตเงินก้อนใหญ่!</p>
      </div>
      <div>
        <button class="btn-action purple" ${state.money < 12000 ? 'disabled' : ''} onclick="buyMysteryBox(12000, true)">เปิดหีบ VIP 12,000 ฿</button>
      </div>
    `;
    body.appendChild(vipCard);
  } else if (currentShopTab === 'boats') {
    BOATS.forEach(b => {
      const owned = state.boatLv >= b.lv;
      const isNext = state.boatLv + 1 === b.lv;
      const canBuy = isNext && state.money >= b.cost && state.level >= b.reqLv;
      const card = document.createElement('div');
      card.className = 'card' + (owned ? ' plus-card' : '');
      card.innerHTML = `
        <div class="card-info">
          <h3>🚤 ${b.name} ${state.boatLv === b.lv ? '<span style="color:#86efac;">(ใช้งานอยู่)</span>' : ''}</h3>
          <p>${b.desc}</p>
          ${b.lv > 0 ? `<p style="color:var(--accent); margin-top:3px;">ปลดล็อกที่ผู้เล่น <strong>Lv.${b.reqLv}</strong></p>` : ''}
        </div>
        <div>
          ${owned
            ? `<button class="btn-action" disabled>เป็นเจ้าของแล้ว</button>`
            : isNext
              ? `<button class="btn-action gold" ${!canBuy ? 'disabled' : ''} onclick="buyBoat(${b.lv})">${state.level < b.reqLv ? `ต้อง Lv.${b.reqLv}` : `ซื้อ ${b.cost.toLocaleString()} ฿`}</button>`
              : `<button class="btn-action" disabled>ต้องซื้อลำก่อนหน้า</button>`
          }
        </div>
      `;
      body.appendChild(card);
    });
  } else if (currentShopTab === 'skills') {
    SKILLS.forEach(sk => {
      const curLv = state.skills?.[sk.id] || 0;
      const isMax = curLv >= sk.maxLv;
      const cost = getSkillCost(sk, curLv);
      const card = document.createElement('div');
      card.className = 'card plus-card';
      card.innerHTML = `
        <div class="card-info">
          <h3>${sk.icon} ${sk.name} <span style="color:var(--gold);">(Lv.${curLv}/${sk.maxLv})</span></h3>
          <p>${sk.desc}</p>
          <p style="color:#86efac; margin-top:3px;">โบนัสติดตัวถาวร ใช้ได้กับทุกภูมิภาค</p>
        </div>
        <div>
          ${isMax
            ? `<button class="btn-action" disabled>MAX</button>`
            : `<button class="btn-action purple" ${state.money < cost ? 'disabled' : ''} onclick="trainSkill('${sk.id}')">ฝึกวิชา ${cost.toLocaleString()} ฿</button>`
          }
        </div>
      `;
      body.appendChild(card);
    });
  }
}

function upgradeGear(catKey, lvKey) {
  const next = UPGRADE_TABLES[catKey][state[lvKey]];
  if (next && state.money >= next.cost) {
    state.money -= next.cost;
    state[lvKey]++;
    saveGame();
    updateHUD();
    renderShopModal();
    playSound('win');
  }
}

function plusGear(plusKey) {
  const curPlus = state[plusKey] || 0;
  if (curPlus >= 20) return;
  const cost = getPlusCost(curPlus);
  const reqLv = getPlusReqLevel(curPlus);
  if (state.level >= reqLv && state.money >= cost) {
    state.money -= cost;
    state[plusKey] = curPlus + 1;
    saveGame();
    updateHUD();
    renderShopModal();
    playSound('levelup');
  }
}

function trainSkill(skillId) {
  const sk = SKILLS.find(s => s.id === skillId);
  if (!sk) return;
  const curLv = state.skills?.[skillId] || 0;
  if (curLv >= sk.maxLv) return;
  const cost = getSkillCost(sk, curLv);
  if (state.money >= cost) {
    state.money -= cost;
    state.skills[skillId] = curLv + 1;
    saveGame();
    updateHUD();
    renderShopModal();
    playSound('levelup');
  }
}

function buyBait(baitId) {
  const b = BAITS[baitId];
  if (state.money >= b.price) {
    state.money -= b.price;
    state.baits[baitId] = (state.baits[baitId] || 0) + b.qtyPerBuy;
    state.selectedBait = baitId;
    saveGame();
    updateHUD();
    renderShopModal();
    playSound('tick');
  }
}

function buyConsumable(id) {
  const item = CONSUMABLES.find(c => c.id === id);
  if (item && state.money >= item.price) {
    state.money -= item.price;
    state.buffs[id] = (state.buffs[id] || 0) + item.charges;
    saveGame();
    updateHUD();
    renderShopModal();
    playSound('win');
  }
}

function buyBoat(lv) {
  const b = BOATS[lv];
  if (b && state.boatLv + 1 === lv && state.level >= b.reqLv && state.money >= b.cost) {
    state.money -= b.cost;
    state.boatLv = lv;
    saveGame();
    updateHUD();
    renderShopModal();
    playSound('levelup');
    setStatus(`🚤 ซื้อ "${b.name}" สำเร็จ! พร้อมออกล่าแล้ว!`);
  }
}

function buyMysteryBox(cost, isVip) {
  if (state.money < cost) return;
  state.money -= cost;
  const r = Math.random();
  let msg = '';

  if (!isVip) {
    if (r < 0.28) {
      state.buffs.chum += 5;
      state.buffs.tonic += 5;
      msg = '🎁 ได้รับ หัวเชื้ออ่อยจ้าวถิ่น (5) + น้ำยาเซียนเบ็ด (5)!';
    } else if (r < 0.52) {
      state.buffs.shockLeader += 2;
      state.baits.livefish = (state.baits.livefish || 0) + 12;
      msg = '🎁 ได้รับ สายลีดเดอร์กันขาด (2) + ลูกปลาเหยื่อ (12)!';
    } else if (r < 0.78) {
      const expBonus = 150 + state.level * 40;
      state.exp += expBonus;
      while (state.exp >= expToNext(state.level)) {
        state.exp -= expToNext(state.level);
        state.level++;
      }
      msg = `🎁 ได้รับตำราเซียนเบ็ด (+${expBonus} EXP)!`;
    } else {
      const jackpot = 1800 + Math.floor(Math.random() * 1400);
      state.money += jackpot;
      msg = `🎁 แจ็คพอตหีบทองคำ! ได้รับเงิน +${jackpot.toLocaleString()} ฿!`;
    }
  } else {
    if (r < 0.30) {
      state.buffs.masterElixir += 15;
      state.buffs.tonic += 15;
      msg = '💎 ได้รับ ยาชูกำลังเซียน (15) + น้ำยาทองคำ (15)!';
    } else if (r < 0.58) {
      state.buffs.shockLeader += 12;
      state.buffs.chum += 15;
      msg = '💎 ได้รับ สายลีดเดอร์กันขาด (12) + หัวเชื้อ (15)!';
    } else if (r < 0.82) {
      const expBonus = 1200 + state.level * 220;
      state.exp += expBonus;
      while (state.exp >= expToNext(state.level)) {
        state.exp -= expToNext(state.level);
        state.level++;
      }
      msg = `💎 คัมภีร์เซียนเจ้าสมุทร (+${expBonus.toLocaleString()} EXP)!`;
    } else {
      const jackpot = 22000 + Math.floor(Math.random() * 18000);
      state.money += jackpot;
      msg = `💎 แจ็คพอตคลังสมุทร! ได้รับเงิน +${jackpot.toLocaleString()} ฿!`;
    }
  }

  saveGame();
  updateHUD();
  renderShopModal();
  playSound('win');
  setStatus(msg, 'levelup');
  alert(msg);
}

function switchDexFilter(filter, btn) {
  currentDexFilter = filter;
  btn.parentElement.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderFishModal();
}

function renderFishModal() {
  const grid = document.getElementById('fishGrid');
  grid.innerHTML = '';

  const filtered = FISH_DB.filter(f => {
    const has = !!state.collection[f.id];
    if (currentDexFilter === 'caught') return has;
    if (currentDexFilter === 'unknown') return !has;
    return true;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; color:var(--muted); padding:24px;">ยังไม่มีรายการในหมวดนี้</div>`;
    return;
  }

  filtered.forEach((f, idx) => {
    const rec = state.collection[f.id];
    const mapObj = MAPS.find(m => m.id === f.map);
    const baitNames = f.baits.map(bid => BAITS[bid].name).join(', ');
    const card = document.createElement('div');
    card.className = 'fish-card' + (rec ? ' caught' : '');

    if (rec) {
      card.onclick = () => openTrophyModal(f.id);
      card.innerHTML = `
        <div class="fish-card-head">
          <div class="fish-thumb">${drawFishSVG(f, 58, 38, false, 'dex_' + idx)}</div>
          <div>
            <strong style="font-size:0.95rem;">${f.name}</strong>
            <div style="font-size:0.74rem; color:var(--accent);">📍 ${mapObj.shortName}</div>
          </div>
        </div>
        <div style="font-size:0.75rem; color:#cbd5e1; line-height:1.45;">
          🌊 ความลึก: ${f.minDepth} - ${f.maxDepth} ม.<br>
          🪱 เหยื่อที่ใช้: <span style="color:var(--gold)">${baitNames}</span>
        </div>
        <div style="font-size:0.75rem; color:#86efac; border-top:1px solid rgba(255,255,255,0.08); padding-top:5px; display:flex; justify-content:space-between; align-items:center;">
          <span>ใหญ่สุด: <strong>${rec.maxW} กก.</strong> (${rec.maxL} ซม.)</span>
          <span style="color:var(--gold); font-size:0.72rem;">📸 ดูการ์ด</span>
        </div>
      `;
    } else {
      card.innerHTML = `
        <div class="fish-card-head">
          <div class="fish-thumb">${drawFishSVG(f, 58, 38, true, 'dex_' + idx)}</div>
          <div>
            <strong style="font-size:0.95rem; color:var(--muted);">??? (ยังไม่เคยตกได้)</strong>
            <div style="font-size:0.74rem; color:var(--muted);">📍 แหล่งที่พบ: ???</div>
          </div>
        </div>
        <div style="font-size:0.75rem; color:var(--muted); line-height:1.45;">
          🌊 ความลึก: ???<br>
          🪱 เหยื่อที่ใช้: ???
        </div>
        <div style="font-size:0.72rem; color:#64748b; font-style:italic; border-top:1px solid rgba(255,255,255,0.06); padding-top:5px;">
          ออกไปสำรวจตามภูมิภาคต่างๆ เพื่อปลดล็อคข้อมูล!
        </div>
      `;
    }
    grid.appendChild(card);
  });
}

function openTrophyModal(fishId) {
  const f = FISH_DB.find(x => x.id === fishId);
  const rec = state.collection[fishId];
  if (!f || !rec) return;

  const mapObj = MAPS.find(m => m.id === f.map);
  const sizeRatio = (rec.maxW - f.minW) / Math.max(0.01, (f.maxW - f.minW));
  const rankEl = document.getElementById('trophyRank');
  if (sizeRatio >= 0.85) {
    rankEl.className = 'trophy-rank rank-sss';
    rankEl.textContent = '👑 ขนาดระดับตำนาน (Rank SSS)';
  } else if (sizeRatio >= 0.55) {
    rankEl.className = 'trophy-rank rank-s';
    rankEl.textContent = '⭐ ขนาดใหญ่ระดับเซียน (Rank S)';
  } else {
    rankEl.className = 'trophy-rank rank-a';
    rankEl.textContent = '🎣 ขนาดมาตรฐาน (Rank A)';
  }

  document.getElementById('trophyName').textContent = f.name;
  document.getElementById('trophyLocation').textContent = `📍 พบที่: ${mapObj.name}`;
  document.getElementById('trophySvgWrap').innerHTML = drawFishSVG(f, 190, 115, false, 'trophy');
  document.getElementById('trophyMaxW').textContent = `${rec.maxW} กก.`;
  document.getElementById('trophyMaxL').textContent = `${rec.maxL} ซม.`;
  document.getElementById('trophyCount').textContent = `${rec.count} ตัว`;
  document.getElementById('trophyDesc').textContent = f.desc;

  openModal('trophyModal');
}

// ==========================================
// INIT
// ==========================================
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}
loadSave();
resizeCanvas();
updateHUD();
requestAnimationFrame(loop);