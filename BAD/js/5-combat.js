/* 4. STATE & STATS */
let state = {};
let anim = { heroXOffset:0, enemyXOffset:0, heroFlash:0, enemyFlash:0, particles:[], floats:[], tick:0 };
let isBusy = false;

function initHeroBase() {
  return {
    baseStr:8, baseInt:8, baseVit:8, baseAgi:8, baseDex:8, baseLuk:6,
    str:8, int:8, vit:8, agi:8, dex:8, luk:6,
    flatHp:0, flatMp:0, flatAtk:0, flatMatk:0, flatDef:0, flatMdef:0,
    flatSpd:0, flatCrit:0, flatCritDmg:0, flatHit:0, flatEva:0,
    flatEffHit:0, flatEffRes:0, lifesteal:0,
    hp:176, maxHp:176, mp:62, maxMp:62,
    ct:0, status:{},
    weapon:WEAPONS.rusty,
    cards:[],
    classes:[],
    gold:0
  };
}

function recalcHeroStats(keepRatio = true) {
  const h = state.hero;
  const oldMaxHp = h.maxHp || 100;
  const oldMaxMp = h.maxMp || 50;
  const hpRatio = (typeof h.hp === 'number' && oldMaxHp > 0) ? (h.hp / oldMaxHp) : 1;
  const mpRatio = (typeof h.mp === 'number' && oldMaxMp > 0) ? (h.mp / oldMaxMp) : 1;

  h.str = h.baseStr; h.int = h.baseInt; h.vit = h.baseVit;
  h.agi = h.baseAgi; h.dex = h.baseDex; h.luk = h.baseLuk;
  h.flatHp = 0; h.flatMp = 0; h.flatAtk = 0; h.flatMatk = 0; h.flatDef = 0; h.flatMdef = 0;
  h.flatSpd = 0; h.flatCrit = 0; h.flatCritDmg = 0; h.flatHit = 0; h.flatEva = 0;
  h.flatEffHit = 0; h.flatEffRes = 0; h.lifesteal = 0;

  for (const c of h.cards) {
    const def = CARD_DEFS.find(d => d.id === c.id);
    if (def) def.apply(h, c.tier);
  }

  applyClassBonuses(h);

  const w = h.weapon;
  if (w.trait === 'blood_drain') h.lifesteal += 12;
  if (w.trait === 'hell_blade') h.lifesteal += 15;
  if (h.classes && h.classes.includes('merchant')) {
    const goldBonus = Math.min(20, Math.floor((h.gold || 0) / 100) * 2);
    if (goldBonus > 0) {
      h.flatAtk += Math.round(h.flatAtk * goldBonus / 100 + h.str * 2.2 * goldBonus / 100);
      h.flatMatk += Math.round(h.flatMatk * goldBonus / 100 + h.int * 2.5 * goldBonus / 100);
    }
  }

  h.maxHp = Math.round(80 + h.vit * 12 + h.flatHp);
  h.maxMp = Math.round(30 + h.int * 4 + h.flatMp);
  h.atk = Math.round(8 + h.str * 2.2 + h.dex * 0.6 + w.atk + h.flatAtk);
  h.matk = Math.round(6 + h.int * 2.5 + w.matk + h.flatMatk);
  h.def = Math.round(2 + h.vit * 1.2 + h.str * 0.3 + w.def + h.flatDef);
  h.mdef = Math.round(2 + h.int * 1.0 + h.vit * 0.5 + w.mdef + h.flatMdef);
  h.spd = Math.round(10 + h.agi * 1.5 + w.spd + h.flatSpd);
  h.hitRate = Math.min(100, Math.round(88 + h.dex * 1.1 + h.flatHit));
  h.evasion = Math.min(60, Math.round(h.agi * 0.55 + h.luk * 0.5 + h.flatEva));
  h.critRate = Math.min(95, Math.round(5 + h.dex * 0.55 + h.luk * 0.8 + w.crit + h.flatCrit));
  h.critDmg = Math.round(150 + h.str * 0.6 + h.luk * 1.0 + h.flatCritDmg);
  h.effHit = Math.round(8 + h.int * 0.65 + h.dex * 0.65 + w.effHit + h.flatEffHit);
  h.effRes = Math.round(6 + h.vit * 0.65 + h.luk * 0.65 + h.flatEffRes);
  if (h.classes && h.classes.includes('cleric')) {
    h.effRes = Math.round(h.effRes * 1.25);
  }

  if (keepRatio) {
    h.hp = Math.max(1, Math.min(h.maxHp, Math.round(h.maxHp * hpRatio)));
    h.mp = Math.max(0, Math.min(h.maxMp, Math.round(h.maxMp * mpRatio)));
  } else {
    h.hp = h.maxHp;
    h.mp = h.maxMp;
  }
}

/* 5. SKILLS & COMBAT */
const SKILLS = [
  { id:'attack', name:'⚔️ โจมตีปกติ', cost:0, mpGain:6, desc:()=>`กายภาพ 100% ATK (+6 MP)`, dynamic:false },
  { id:'class1', name:'❓ สกิลอาชีพ 1', cost:0, desc:()=>`ยังไม่เลือกอาชีพ — ผ่านชั้น 7 เพื่อปลดล็อก`, dynamic:true },
  { id:'class2', name:'❓ สกิลอาชีพ 2', cost:0, desc:()=>`ยังไม่เลือกอาชีพ — ผ่านชั้น 7 เพื่อปลดล็อก`, dynamic:true },
  { id:'special', name:'⭐ Ultimate', cost:0, desc:()=>`ปลดล็อกเมื่อเลือกอาชีพที่ 2 (ชั้น 14)`, dynamic:true },
  { id:'heal', name:'✨ ฟื้นฟูศักดิ์สิทธิ์', cost:14, desc:()=>`ฮีล HP (INT+VIT) และล้างดีบัฟ 1 อย่าง`, dynamic:false },
  { id:'guard', name:'🛡️ ตั้งรับ & ชาร์จ', cost:0, mpGain:20, desc:()=>`ลดดาเมจรับ 50% 1 เทิร์น (+20 MP)`, dynamic:false }
];

function resolveSkill(sk) {
  if (!sk) return sk;
  if (sk.id === 'class1' || sk.id === 'class2') {
    const skills = getClassSkills();
    const idx = sk.id === 'class1' ? 0 : 1;
    if (skills[idx]) {
      const cs = skills[idx];
      let cost = cs.cost;
      if (state.hero.status.mp_reduce && cost > 0) cost = Math.max(0, Math.round(cost * 0.5));
      return { id: cs.id, name: cs.name, cost, desc: cs.desc, _classSkill: cs };
    }
    return { id: sk.id, name: sk.name, cost: 0, desc: sk.desc, _locked: true };
  }
  if (sk.id === 'special') {
    const ult = getUltimateSkill();
    if (ult) {
      let cost = ult.cost;
      if (state.hero.status.mp_reduce && cost > 0) cost = Math.max(0, Math.round(cost * 0.5));
      return { id: ult.id, name: '👑 ' + ult.name, cost, desc: ult.desc, _ult: ult };
    }
    const ws = WEAPON_SKILLS[state.hero.weapon.id] || WEAPON_SKILLS.rusty;
    return { id:'special', name:ws.name, cost:ws.cost, desc:() => ws.desc, _ws: ws };
  }
  return sk;
}

function performSpecial(h, e, skill) {
  const ws = WEAPON_SKILLS[h.weapon.id] || WEAPON_SKILLS.rusty;
  let total = 0, anyCrit = false;
  for (let i = 0; i < (ws.hits || 1); i++) {
    let pwr, defV;
    const pierce = 1 - (ws.pierce || 0);
    if (ws.kind === 'magic') { pwr = h.matk * ws.mult; defV = e.mdef * pierce; }
    else if (ws.kind === 'hybrid') { pwr = (h.atk + h.matk) * ws.mult; defV = ((e.def + e.mdef) / 2) * pierce; }
    else { pwr = h.atk * ws.mult; defV = e.def * pierce; }
    const r = calcDamage(pwr, defV, h.critRate + (ws.critBonus || 0), h.critDmg, e.status.defdown, false);
    total += r.dmg; anyCrit = anyCrit || r.isCrit;
  }
  e.hp = Math.max(0, e.hp - total);
  anim.enemyFlash = 14;
  playSfx(ws.kind === 'magic' ? 'magic' : 'crit');
  spawnParticles(355, 150, ws.kind === 'magic' ? '#c084fc' : '#facc15', 26);
  spawnFloat(355, 115, `${ws.name.split(' ')[0]} -${total}`, '#facc15');
  addLog(`ผู้กล้าปล่อยสกิลอาวุธ ${skill.name} ทำดาเมจ ${total}${anyCrit ? ' (คริติคอล!)' : ''}`, 'log-crit');

  (ws.enemy || []).forEach(([t, ch, d]) => tryApplyStatus(h, e, t, ch, d, false));

  if (h.lifesteal > 0 && total > 0) {
    const ls = Math.max(1, Math.round(total * (h.lifesteal / 100)));
    h.hp = Math.min(h.maxHp, h.hp + ls);
    spawnFloat(125, 130, `+${ls}`, '#52b788');
  }

  const names = { defdown:'เกราะแตก', bleed:'เลือดไหล', burn:'เผาไหม้', poison:'ติดพิษ', stun:'สตั๊น' };
  if (ws.recoil) {
    const rd = Math.max(1, Math.round(h.maxHp * ws.recoil / 100));
    h.hp = Math.max(1, h.hp - rd);
    spawnFloat(125, 100, `-${rd} (ผลสะท้อน)`, '#ff4d6d');
    addLog(`⚠️ ผลเสียของสกิล: ผู้กล้าเสีย HP ${rd}`, 'log-enemy');
  }
  (ws.self || []).forEach(([t, d]) => {
    h.status[t] = Math.max(h.status[t] || 0, d);
    spawnFloat(120, 80, `${names[t]}!`, '#ff8fa3');
    addLog(`⚠️ ผลเสียของสกิล: ผู้กล้า${names[t]}`, 'log-enemy');
  });
  finishHeroAction();
}

function startNewGame() {
  document.getElementById('endModal').classList.remove('active');
  document.getElementById('rewardModal').classList.remove('active');
  document.getElementById('classModal').classList.remove('active');
  state = { floor:1, wins:0, hero:initHeroBase(), enemy:null, waitingPlayer:false, gameOver:false };
  isBusy = false;
  anim.particles = []; anim.floats = [];
  recalcHeroStats(false);
  document.getElementById('combatLog').innerHTML = '';
  addLog('เริ่มการผจญภัย! เป้าหมายคือการปราบจอมมารที่ชั้น 20!', 'log-sys');
  addLog('💡 เคล็ดลับ: ผ่านชั้น 7 และ 14 เพื่อเลือกอาชีพ — รวม 2 อาชีพเป็นอาชีพผสมพร้อมท่า Ultimate!', 'log-sys');
  startFloor(1);
}

function startFloor(floor) {
  state.floor = floor;
  state.hero.ct = 0;
  state.hero.status = {};
  state.enemy = createEnemyForFloor(floor);
  isBusy = false;
  const e = state.enemy;
  addLog(`=== ชั้นที่ ${floor}${floor > 20 ? '' : '/20'}: พบ ${e.name} ===`, e.isBoss ? 'log-crit' : 'log-sys');
  applyClassPassivesOnStart(state.hero, e);
  if (state.hero.classes && state.hero.classes.includes('bard')) {
    e.spd = Math.round(e.spd * 0.9);
  }
  if (state.hero.classes && state.hero.classes.includes('berserker')) {
    state.hero.status.berserk_passive = 1;
  }
  updateUI();
  advanceTurnLoop();
}

function computeTurnQueuePreview() {
  const h = state.hero, e = state.enemy;
  if (!e) return [];
  let hCt = h.ct, eCt = e.ct;
  const hSpd = Math.max(1, h.spd), eSpd = Math.max(1, e.spd);
  const queue = [];
  for (let i = 0; i < 6; i++) {
    const hNeed = Math.max(0, (100 - hCt) / hSpd);
    const eNeed = Math.max(0, (100 - eCt) / eSpd);
    if (hNeed <= eNeed) {
      hCt += hNeed * hSpd; eCt += hNeed * eSpd;
      hCt -= 100;
      queue.push('hero');
    } else {
      hCt += eNeed * hSpd; eCt += eNeed * eSpd;
      eCt -= 100;
      queue.push('enemy');
    }
  }
  return queue;
}

function advanceTurnLoop() {
  if (state.gameOver || state.enemy.hp <= 0 || state.hero.hp <= 0) return;
  const h = state.hero, e = state.enemy;
  while (h.ct < 100 && e.ct < 100) {
    const hNeed = (100 - h.ct) / Math.max(1, h.spd);
    const eNeed = (100 - e.ct) / Math.max(1, e.spd);
    const dt = Math.min(hNeed, eNeed);
    h.ct += dt * h.spd;
    e.ct += dt * e.spd;
  }
  updateUI();
  if (h.ct >= 100) { h.ct -= 100; beginHeroTurn(); }
  else { e.ct -= 100; beginEnemyTurn(); }
}

function processStartTurnStatus(unit, isHero) {
  const name = isHero ? 'ผู้กล้า' : state.enemy.name;
  let skipped = false;

  if (unit.status.guard) delete unit.status.guard;

  if (isHero) {
    const tr = unit.weapon.trait;
    if (tr === 'mp_regen' || tr === 'excalibur') {
      const g = tr === 'excalibur' ? 6 : 4;
      unit.mp = Math.min(unit.maxMp, unit.mp + g);
    }
    if (tr === 'astral_magic') unit.mp = Math.min(unit.maxMp, unit.mp + 10);
    if (tr === 'holy_regen' || tr === 'excalibur') {
      const heal = Math.round(unit.maxHp * (tr === 'excalibur' ? 0.05 : 0.06));
      if (unit.hp < unit.maxHp) {
        unit.hp = Math.min(unit.maxHp, unit.hp + heal);
        spawnFloat(120, 120, `+${heal}`, '#52b788');
      }
    }
    if (unit.classes && unit.classes.includes('mage')) {
      const mpGain = Math.round(unit.maxMp * 0.10);
      unit.mp = Math.min(unit.maxMp, unit.mp + mpGain);
      spawnFloat(120, 100, `+${mpGain} MP (กระแสเวทย์)`, '#3da9fc');
    }
    if (unit.classes && unit.classes.includes('cleric')) {
      const heal = Math.round(unit.maxHp * 0.05);
      if (unit.hp < unit.maxHp) {
        unit.hp = Math.min(unit.maxHp, unit.hp + heal);
        spawnFloat(120, 120, `+${heal} (พรแห่งแสง)`, '#fde047');
      }
    }
    if (unit.status.heal_regen) {
      const heal = Math.round(unit.maxHp * 0.10);
      unit.hp = Math.min(unit.maxHp, unit.hp + heal);
      spawnFloat(120, 130, `+${heal} (Hymn)`, '#fde047');
      unit.status.heal_regen--;
      if (unit.status.heal_regen <= 0) delete unit.status.heal_regen;
    }
    if (unit.status.mp_regen_buff) {
      const g = Math.round(unit.maxMp * 0.10);
      unit.mp = Math.min(unit.maxMp, unit.mp + g);
      unit.status.mp_regen_buff--;
      if (unit.status.mp_regen_buff <= 0) delete unit.status.mp_regen_buff;
    }
    if (unit.status.berserk_turns) {
      unit.status.berserk_turns--;
      if (unit.status.berserk_turns <= 0) { delete unit.status.berserk_atk; delete unit.status.berserk_turns; }
    }
    if (unit.status.mp_reduce) {
      unit.status.mp_reduce--;
      if (unit.status.mp_reduce <= 0) delete unit.status.mp_reduce;
    }
  }

  ['poison', 'burn', 'bleed'].forEach(st => {
    if (unit.status[st] && unit.status[st] > 0) {
      let dmg = 0, label = '', col = '#fff';
      if (st === 'poison') { dmg = Math.max(3, Math.round(unit.maxHp * 0.06)); label = 'พิษ'; col = '#52b788'; }
      if (st === 'burn') { dmg = Math.max(4, Math.round(unit.maxHp * 0.07)); label = 'เผาไหม้'; col = '#fb8500'; }
      if (st === 'bleed') { dmg = Math.max(4, Math.round(unit.maxHp * 0.065)); label = 'เลือดไหล'; col = '#ff4d6d'; }
      if (unit.status.dot_boost) dmg *= unit.status.dot_boost;
      if (!isHero && state.hero.status.dot_boost) dmg *= state.hero.status.dot_boost;
      unit.hp = Math.max(0, unit.hp - dmg);
      spawnFloat(isHero ? 120 : 355, 115, `-${dmg} (${label})`, col);
      addLog(`${name} โดนดาเมจ${label} -${dmg} HP`, isHero ? 'log-enemy' : 'log-hero');
      unit.status[st]--;
      if (unit.status[st] <= 0) delete unit.status[st];
    }
  });

  if (!isHero && unit.status.rune_mark && unit.status.rune_mark > 0) {
    const dmg = Math.round(state.hero.matk * 1.5);
    unit.hp = Math.max(0, unit.hp - dmg);
    spawnFloat(355, 95, `ตราระเบิด! -${dmg}`, '#8b5cf6');
    addLog(`🔮 ตราเวทระเบิด! ${name} -${dmg}`, 'log-hero');
    unit.status.rune_mark--;
    if (unit.status.rune_mark <= 0) delete unit.status.rune_mark;
  }

  ['defdown', 'atk_down', 'mdef_down', 'slow', 'confuse', 'shield_acid'].forEach(b => {
    if (unit.status[b] && unit.status[b] > 0) {
      if (unit.status[b] === 99) return;
      unit.status[b]--;
      if (unit.status[b] <= 0) delete unit.status[b];
    }
  });
  if (isHero) {
    ['buff_atk','buff_matk','buff_def','buff_spd','buff_crit','lifesteal_buff','counter','iron_fortress','evade_next','immortal','debuff_immune','double_turn','gold_shield'].forEach(b => {
      if (unit.status[b] && unit.status[b] > 0) {
        unit.status[b]--;
        if (unit.status[b] <= 0) {
          if (b === 'counter') delete unit.status.counter_dmg;
          delete unit.status[b];
        }
      }
    });
  }

  if (unit.hp <= 0) return { dead:true, skipped:true };

  if (unit.status.confuse && unit.status.confuse > 0) {
    const cdmg = Math.max(5, Math.round(unit.maxHp * 0.08));
    unit.hp = Math.max(0, unit.hp - cdmg);
    spawnFloat(isHero ? 120 : 355, 95, `สับสน! -${cdmg}`, '#f472b6');
    addLog(`${name} สับสนทำร้ายตัวเอง -${cdmg}`, 'log-sys');
    unit.status.confuse--;
    if (unit.status.confuse <= 0) delete unit.status.confuse;
    skipped = true;
    if (unit.hp <= 0) return { dead:true, skipped:true };
  }

  if (unit.status.stun && unit.status.stun > 0) {
    unit.status.stun--;
    if (unit.status.stun <= 0) delete unit.status.stun;
    skipped = true;
    spawnFloat(isHero ? 120 : 355, 95, 'มึนงง! ข้ามเทิร์น', '#facc15');
    addLog(`${name} ติดสถานะสตั๊น! ไม่สามารถขยับได้`, 'log-sys');
  }
  return { dead:false, skipped };
}

function beginHeroTurn() {
  const res = processStartTurnStatus(state.hero, true);
  updateUI();
  if (res.dead) { handleDefeat(); return; }
  if (res.skipped) {
    isBusy = true;
    setTimeout(() => { isBusy = false; advanceTurnLoop(); }, 650);
    return;
  }
  state.waitingPlayer = true;
  updateUI();
}

function tryApplyStatus(attacker, target, statusType, baseChance, duration, targetIsHero) {
  const effHit = attacker.effHit || 10;
  const effRes = target.effRes || 5;
  const chance = Math.max(10, Math.min(95, baseChance + effHit - effRes));
  if (targetIsHero && target.status && target.status.debuff_immune) {
    spawnFloat(120, 85, 'ต้านดีบัฟ!', '#fde047');
    addLog(`🛡️ ผู้กล้าต้านทานสถานะ ${statusType} ได้!`, 'log-sys');
    return false;
  }
  if (Math.random() * 100 < chance) {
    target.status[statusType] = Math.max(target.status[statusType] || 0, duration);
    const names = { poison:'ติดพิษ!', burn:'เผาไหม้!', bleed:'เลือดไหล!', stun:'สตั๊น!', defdown:'เกราะแตก!', atk_down:'ATK ลด!', mdef_down:'MDEF ลด!', slow:'SPD ลด!', confuse:'สับสน!' };
    const cols = { poison:'#52b788', burn:'#fb8500', bleed:'#ff4d6d', stun:'#facc15', defdown:'#a78bfa', atk_down:'#a78bfa', mdef_down:'#a78bfa', slow:'#a78bfa', confuse:'#f472b6' };
    const label = names[statusType] || statusType + '!';
    const col = cols[statusType] || '#fff';
    spawnFloat(targetIsHero ? 120 : 355, 85, label, col);
    addLog(`➔ ${targetIsHero ? 'ผู้กล้า' : target.name} ${label}`, 'log-sys');
    return true;
  }
  return false;
}

function calcDamage(rawPower, defVal, critRate, critDmg, targetHasDefDown, targetGuarding) {
  const effDef = targetHasDefDown ? defVal * 0.65 : defVal;
  let dmg = rawPower * (100 / (100 + effDef * 1.45));
  dmg *= (0.93 + Math.random() * 0.14);
  const isCrit = Math.random() * 100 < critRate;
  if (isCrit) dmg *= (critDmg / 100);
  if (targetGuarding) dmg *= 0.5;
  return { dmg: Math.max(1, Math.round(dmg)), isCrit };
}

function playerAction(skillId) {
  if (!state.waitingPlayer || isBusy || state.gameOver) return;
  let rawSk = SKILLS.find(s => s.id === skillId);
  if (!rawSk) {
    rawSk = { id: skillId, dynamic: true };
  }
  const skill = resolveSkill(rawSk);
  const h = state.hero, e = state.enemy;
  if (!skill || skill._locked) {
    addLog('🔒 สกิลนี้ยังไม่ปลดล็อก — ผ่านชั้น 7 เพื่อเลือกอาชีพ', 'log-sys');
    return;
  }
  if (h.mp < skill.cost) {
    addLog('💧 MP ไม่พอ!', 'log-sys');
    return;
  }

  state.waitingPlayer = false;
  isBusy = true;
  h.mp -= skill.cost;
  if (skill.mpGain) h.mp = Math.min(h.maxMp, h.mp + skill.mpGain);

  if (skillId === 'guard') {
    h.status.guard = true;
    playSfx('heal');
    spawnParticles(125, 160, '#38bdf8', 10);
    spawnFloat(125, 110, 'ตั้งรับ +20 MP', '#38bdf8');
    addLog('ผู้กล้าตั้งโล่ป้องกัน (ลดดาเมจ 50%) และชาร์จ +20 MP', 'log-hero');
    finishHeroAction();
    return;
  }

  if (skillId === 'heal') {
    const healAmt = Math.round(28 + h.int * 2.1 + h.vit * 1.4);
    h.hp = Math.min(h.maxHp, h.hp + healAmt);
    const debuffs = ['poison', 'burn', 'bleed', 'defdown'].filter(k => h.status[k]);
    let cleanText = '';
    if (debuffs.length > 0) { delete h.status[debuffs[0]]; cleanText = ' & ล้างสถานะ!'; }
    playSfx('heal');
    spawnParticles(125, 165, '#52b788', 14);
    spawnFloat(125, 110, `+${healAmt} HP${cleanText}`, '#52b788');
    addLog(`ผู้กล้าใช้ฟื้นฟูศักดิ์สิทธิ์ +${healAmt} HP${cleanText}`, 'log-heal');
    finishHeroAction();
    return;
  }

  anim.heroXOffset = 34;
  setTimeout(() => { anim.heroXOffset = 0; }, 180);

  if (skill._ult) {
    skill._ult.execute(h, e);
    return;
  }
  if (skillId === 'special' && skill._ws) {
    performSpecial(h, e, skill);
    return;
  }
  if (skill._classSkill) {
    skill._classSkill.execute(h, e);
    return;
  }

  const hitChance = Math.min(99, h.hitRate - Math.floor(e.spd * 0.25));
  if (Math.random() * 100 > hitChance) {
    playSfx('miss');
    spawnFloat(355, 115, 'MISS!', '#94a3b8');
    addLog(`ผู้กล้าใช้ ${skill.name} แต่ศัตรูหลบได้!`, 'log-hero');
    finishHeroAction();
    return;
  }

  if (skillId === 'attack') {
    const res = calcDamage(h.atk, e.def, h.critRate, h.critDmg, e.status.defdown, false);
    e.hp = Math.max(0, e.hp - res.dmg);
    anim.enemyFlash = 10;
    playSfx(res.isCrit ? 'crit' : 'hit');
    spawnParticles(355, 160, res.isCrit ? '#facc15' : '#ffffff', res.isCrit ? 18 : 10);
    spawnFloat(355, 115, `${res.isCrit ? 'CRIT! ' : ''}-${res.dmg}`, res.isCrit ? '#facc15' : '#ffffff');
    addLog(`ผู้กล้าใช้ ${skill.name} ทำดาเมจ ${res.dmg}${res.isCrit ? ' (คริติคอล!)' : ''}`, res.isCrit ? 'log-crit' : 'log-hero');
    if (h.weapon.trait === 'poison_edge') tryApplyStatus(h, e, 'poison', 30, 3, false);
    if (h.weapon.trait === 'blood_drain') tryApplyStatus(h, e, 'bleed', 35, 3, false);
    if (h.weapon.trait === 'shock_hit') tryApplyStatus(h, e, 'stun', 24, 1, false);
    if (h.weapon.trait === 'hell_blade') tryApplyStatus(h, e, 'burn', 40, 3, false);

    if (h.lifesteal > 0 && res.dmg > 0) {
      const ls = Math.max(1, Math.round(res.dmg * (h.lifesteal / 100)));
      h.hp = Math.min(h.maxHp, h.hp + ls);
      spawnFloat(125, 130, `+${ls}`, '#52b788');
    }
    finishHeroAction();
  }
}

function finishHeroAction() {
  updateUI();
  if (state.enemy.hp <= 0) setTimeout(handleVictory, 450);
  else {
    const h = state.hero;
    if (h.status.skeleton && h.status.skeleton > 0 && state.enemy.hp > 0) {
      skeletonAttack(h, state.enemy);
      if (h.status.sk_double && h.status.sk_double > 0) {
        skeletonAttack(h, state.enemy);
        h.status.sk_double--;
        if (h.status.sk_double <= 0) delete h.status.sk_double;
      }
    }
    if (h.status.double_turn && h.status.double_turn > 0) {
      setTimeout(() => {
        isBusy = false;
        h.ct = 100;
        advanceTurnLoop();
      }, 480);
    } else {
      setTimeout(() => { isBusy = false; advanceTurnLoop(); }, 480);
    }
  }
}

function beginEnemyTurn() {
  isBusy = true;
  const e = state.enemy, h = state.hero;
  const res = processStartTurnStatus(e, false);
  updateUI();
  if (res.dead) { setTimeout(handleVictory, 400); return; }
  if (res.skipped) {
    setTimeout(() => { isBusy = false; advanceTurnLoop(); }, 650);
    return;
  }

  setTimeout(() => {
    anim.enemyXOffset = -30;
    setTimeout(() => { anim.enemyXOffset = 0; }, 180);

    e.cd--;
    const useSpecial = e.cd <= 0;
    if (useSpecial) e.cd = e.specialCd;

    let evadeChance = h.evasion;
    if (h.status.evade_next) evadeChance = 100;
    if (Math.random() * 100 < evadeChance) {
      playSfx('miss');
      spawnFloat(125, 115, h.status.evade_next ? 'หลบ 100%! (Evade)' : 'หลบได้! (DODGE)', '#38bdf8');
      addLog(`${e.name} โจมตี แต่ผู้กล้าหลบหลีกได้อย่างพริ้วไหว!`, 'log-hero');
      finishEnemyAction();
      return;
    }

    let dmgRes;
    if (useSpecial) {
      if (e.specialType === 'burn' || e.specialType === 'poison' || e.specialType === 'apocalypse') {
        const pwr = (e.matk * 1.25 + e.atk * 0.35);
        dmgRes = calcDamage(pwr, h.mdef, e.crit, e.critDmg, h.status.defdown, h.status.guard);
      } else {
        dmgRes = calcDamage(e.atk * 1.3, h.def, e.crit, e.critDmg, h.status.defdown, h.status.guard);
      }
      if (e.specialType === 'apocalypse') {
        tryApplyStatus(e, h, 'burn', 45, 2, true);
        tryApplyStatus(e, h, 'defdown', 45, 2, true);
      } else {
        tryApplyStatus(e, h, e.specialType, 48, e.specialType === 'stun' ? 1 : 3, true);
      }
      addLog(`${e.name} ใช้ท่าพิเศษ [${e.specialName}] โดน -${dmgRes.dmg} HP${dmgRes.isCrit ? ' (คริ!)' : ''}`, 'log-enemy');
    } else {
      const pwr = Math.max(e.atk, e.matk * 0.95);
      const isMag = e.matk > e.atk * 1.15;
      dmgRes = calcDamage(pwr, isMag ? h.mdef : h.def, e.crit, e.critDmg, h.status.defdown, h.status.guard);
      addLog(`${e.name} โจมตี โดน -${dmgRes.dmg} HP${dmgRes.isCrit ? ' (คริ!)' : ''}`, 'log-enemy');
    }

    let finalDmg = dmgRes.dmg;
    let absorbed = 0;
    if (h.status.shield && h.status.shield > 0) {
      absorbed = Math.min(h.status.shield, finalDmg);
      h.status.shield -= absorbed;
      finalDmg -= absorbed;
      spawnFloat(120, 95, `โล่ -${absorbed}`, '#38bdf8');
      if (h.status.shield <= 0) {
        delete h.status.shield;
        if (h.status.shield_acid) {
          tryApplyStatus(h, e, 'poison', 80, 3, false);
          tryApplyStatus(h, e, 'atk_down', 70, 2, false);
          tryApplyStatus(h, e, 'defdown', 70, 2, false);
        }
      }
    }
    if (h.status.gold_shield && absorbed > 0) {
      const refund = Math.round(absorbed * 0.5);
      h.gold = (h.gold || 0) + refund;
      spawnFloat(120, 80, `+${refund}G (คืน)`, '#fbbf24');
    }
    h.hp = Math.max(0, h.hp - finalDmg);
    anim.heroFlash = 10;
    playSfx(dmgRes.isCrit ? 'crit' : 'hit');
    spawnParticles(125, 160, '#ff4d6d', dmgRes.isCrit ? 15 : 9);
    spawnFloat(125, 115, `${dmgRes.isCrit ? 'CRIT! ' : ''}-${finalDmg}`, '#ff4d6d');

    if (h.status.counter && h.status.counter > 0 && finalDmg > 0 && e.hp > 0) {
      const counterPct = h.status.counter_dmg || 40;
      const cdmg = Math.max(1, Math.round(finalDmg * counterPct / 100));
      e.hp = Math.max(0, e.hp - cdmg);
      anim.enemyFlash = 8;
      playSfx('crit');
      spawnParticles(355, 160, '#a855f7', 8);
      spawnFloat(340, 100, `สวนกลับ! -${cdmg}`, '#a855f7');
      addLog(`🛡️ สวนกลับ! ${e.name} -${cdmg}`, 'log-hero');
    }

    finishEnemyAction();
  }, 400);
}

function finishEnemyAction() {
  updateUI();
  if (state.hero.hp <= 0) {
    if (state.hero.status.immortal) {
      state.hero.hp = 1;
      spawnFloat(120, 90, 'อมตะ! รอดตาย', '#fde047');
      addLog('✨ อมตะ! รอดจากความตาย', 'log-crit');
      setTimeout(() => { isBusy = false; advanceTurnLoop(); }, 600);
    } else {
      setTimeout(handleDefeat, 450);
    }
  }
  else setTimeout(() => { isBusy = false; advanceTurnLoop(); }, 460);
}

/* 6. VICTORY, REWARDS */
function handleVictory() {
  isBusy = false;
  state.wins++;
  playSfx('win');
  const f = state.floor;
  if (f === 20 && !state.endless) { showEndModal(true); return; }

  const h = state.hero;
  const mpRec = Math.round(h.maxMp * (state.enemy.isBoss ? 0.45 : 0.2));
  h.mp = Math.min(h.maxMp, h.mp + mpRec);
  addLog(`ชนะชั้น ${f}! ฟื้นฟู +${mpRec} MP (HP ไม่ฟื้น)`, 'log-heal');

  if (f === 7 && (!h.classes || h.classes.length === 0)) {
    openClassSelectionModal(1);
    return;
  }
  if (f === 14 && (!h.classes || h.classes.length === 1)) {
    openClassSelectionModal(2);
    return;
  }

  if (f === 5 || f === 10 || f === 15) openWeaponRewardModal(f);
  else openCardRewardModal();
}

function openClassSelectionModal(slot) {
  const modal = document.getElementById('classModal');
  const banner = document.getElementById('classBanner');
  const title = document.getElementById('classTitle');
  const sub = document.getElementById('classSub');
  const container = document.getElementById('classChoices');

  const isFirstClass = (slot === 1);
  const existingClass = state.hero.classes && state.hero.classes[0];

  banner.style.display = 'block';
  if (isFirstClass) {
    banner.textContent = `🎓 ผ่านชั้น 7! ถึงเวลาเลือกอาชีพหลัก (อาชีพที่ 1)`;
    title.textContent = '🧙 เลือกอาชีพหลัก 1 จาก 5 อาชีพ';
    sub.textContent = 'อาชีพที่เลือกจะปลดล็อกสกิลเฉพาะในช่อง 2 และ 3 พร้อม Passive ตลอดการต่อสู้';
  } else {
    banner.textContent = `👑 ผ่านชั้น 14! เลือกอาชีพที่ 2 — รวมร่างเป็นอาชีพผสมหรืออาชีพบริสุทธิ์!`;
    title.textContent = '🧙‍♂️ เลือกอาชีพที่ 2 (สุ่ม 5 อาชีพ) — ปลดล็อก Ultimate!';
    sub.textContent = `อาชีพปัจจุบัน: ${CLASS_DEFS[existingClass] ? CLASS_DEFS[existingClass].name : ''} — การันตีอาชีพเดิม 1 ช่อง + สุ่มอาชีพอื่นอีก 4 ช่อง`;
  }

  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  let randomFive;
  if (isFirstClass || !existingClass) {
    randomFive = shuffle([...MAIN_CLASS_IDS]).slice(0, 5);
  } else {
    const others = shuffle(MAIN_CLASS_IDS.filter(id => id !== existingClass)).slice(0, 4);
    randomFive = shuffle([existingClass, ...others]);
  }

  container.innerHTML = '';
  randomFive.forEach(cid => {
    const def = CLASS_DEFS[cid];
    const isSameAsExisting = !isFirstClass && cid === existingClass;
    const fusionId = isFirstClass ? null : resolveFusionId(existingClass, cid);
    const fusionDef = !isFirstClass ? FUSION_DEFS[fusionId] : null;
    const isPure = isSameAsExisting;

    const div = document.createElement('div');
    div.className = 'class-card' + (fusionDef ? (isPure ? ' pure-preview' : ' fusion-preview') : '');

    const previewCvs = document.createElement('canvas');
    previewCvs.width = 48; previewCvs.height = 48;
    previewCvs.style.cssText = 'image-rendering:pixelated;display:block;margin:0 auto 6px;';
    const previewClasses = isFirstClass ? [cid] : [existingClass, cid];
    drawHeroSprite(previewCvs.getContext('2d'), previewClasses, 4, 8, 2.4, null, 0);

    const head = `<div class="class-card-head">
      <span class="class-card-name" style="color:${def.color}">${def.name}</span>
      <span class="class-card-cat">${def.cat}</span>
    </div>`;

    const statText = `<div class="class-card-stat">📊 ${def.statText}</div>`;
    const passiveText = `<div class="class-card-passive">✨ <b>${def.passive.name}</b>: ${def.passive.desc}</div>`;
    const skillsText = `<div class="class-card-skills">⚔️ <b>${def.skills[0].name}</b> (${def.skills[0].cost}MP)<br>⚔️ <b>${def.skills[1].name}</b> (${def.skills[1].cost}MP)</div>`;

    let ultText = '';
    if (fusionDef) {
      const ultType = isPure ? 'อาชีพบริสุทธิ์' : 'อาชีพผสม';
      ultText = `<div class="class-card-ult">👑 <b>${ultType}: ${fusionDef.name}</b><br>💥 Ultimate: ${fusionDef.ult.name} (${fusionDef.ult.cost}MP)<br>↳ ${fusionDef.ult.desc()}</div>`;
    }

    div.innerHTML = head + statText + passiveText + skillsText + ultText;
    div.insertBefore(previewCvs, div.firstChild);
    div.onclick = () => selectClass(cid, slot);
    container.appendChild(div);
  });

  modal.classList.add('active');
}

function selectClass(classId, slot) {
  const h = state.hero;
  if (slot === 1) {
    h.classes = [classId];
    const def = CLASS_DEFS[classId];
    addLog(`🎓 เลือกอาชีพแรก: ${def.name}!`, 'log-crit');
    addLog(`✨ Passive [${def.passive.name}]: ${def.passive.desc}`, 'log-sys');
    addLog(`⚔️ ปลดล็อกสกิล: ${def.skills[0].name}, ${def.skills[1].name}`, 'log-sys');
  } else {
    const firstClass = h.classes[0];
    h.classes.push(classId);
    const fusionId = resolveFusionId(firstClass, classId);
    const fusionDef = FUSION_DEFS[fusionId];
    const isPure = firstClass === classId;
    const def = CLASS_DEFS[classId];
    addLog(`🎓 เลือกอาชีพที่สอง: ${def.name}!`, 'log-crit');
    if (fusionDef) {
      addLog(`👑 รวมร่างเป็น${isPure ? 'อาชีพบริสุทธิ์' : 'อาชีพผสม'}: ${fusionDef.name}!`, 'log-crit');
      addLog(`💥 ปลดล็อก Ultimate: ${fusionDef.ult.name} — ${fusionDef.ult.desc()}`, 'log-sys');
    }
  }
  recalcHeroStats(true);
  playSfx('merge');
  updateUI();
  document.getElementById('classModal').classList.remove('active');
  const f = state.floor;
  if (f === 5 || f === 10 || f === 15) openWeaponRewardModal(f);
  else openCardRewardModal();
}

function openCardRewardModal() {
  const modal = document.getElementById('rewardModal');
  document.getElementById('mergeBanner').style.display = 'none';
  document.getElementById('rewardTitle').textContent = `🎉 ผ่านชั้น ${state.floor}! เลือกการ์ดพลัง 1 ใบ`;
  document.getElementById('rewardSub').textContent = 'สะสมการ์ดซ้ำ 3 ใบจะรวมร่างเป็น ขั้น 2 (★2) และสูงสุด ขั้น 3 (★3)!';

  const h = state.hero;
  const pool = [...CARD_DEFS];
  const choices = [];
  for (let i = 0; i < 3; i++) {
    const weights = pool.map(c => h.cards.some(x => x.id === c.id && x.tier < 3) ? 2.0 : 1.0);
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let idx = pool.length - 1;
    for (let j = 0; j < pool.length; j++) {
      r -= weights[j];
      if (r <= 0) { idx = j; break; }
    }
    const picked = pool.splice(idx, 1)[0];
    const tier = (state.floor >= 12 && Math.random() < (state.floor >= 20 ? 0.4 : 0.22)) ? 2 : 1;
    choices.push({ def: picked, tier });
  }

  const container = document.getElementById('cardChoices');
  container.innerHTML = '';

  choices.forEach(ch => {
    const countSame = h.cards.filter(c => c.id === ch.def.id && c.tier === ch.tier).length;
    const willMerge = countSame >= 2 && ch.tier < 3;

    const div = document.createElement('div');
    div.className = `choice-card ${willMerge ? 'will-merge' : ''}`;

    const cvs = document.createElement('canvas');
    cvs.width = 32; cvs.height = 32;
    cvs.className = 'card-pixel-art';
    renderIconToCanvas(cvs, ch.def.iconKey);

    div.innerHTML = `
      ${willMerge ? `<div class="merge-tag">⚡ รวมร่างเป็นขั้น ${ch.tier + 1}!</div>` : ''}
      <div class="choice-tier">ระดับ: ★${ch.tier} (มีอยู่ ${countSame}/3)</div>
      <div class="choice-name" style="color:${ch.def.color}">${ch.def.name}</div>
      <div class="choice-stats">${ch.def.desc(ch.tier)}</div>
    `;
    div.insertBefore(cvs, div.querySelector('.choice-tier'));
    div.onclick = () => selectStatCard(ch.def.id, ch.tier);
    container.appendChild(div);
  });

  modal.classList.add('active');
}

function selectStatCard(cardId, tier) {
  const h = state.hero;
  h.cards.push({ id: cardId, tier });

  const mergedMsgs = [];
  for (let t = 1; t <= 2; t++) {
    const matches = h.cards.filter(c => c.id === cardId && c.tier === t);
    if (matches.length >= 3) {
      let removed = 0;
      h.cards = h.cards.filter(c => {
        if (c.id === cardId && c.tier === t && removed < 3) { removed++; return false; }
        return true;
      });
      h.cards.push({ id: cardId, tier: t + 1 });
      const def = CARD_DEFS.find(d => d.id === cardId);
      mergedMsgs.push(`${def.name} รวมร่างเป็น ★ขั้น ${t + 1}!`);
    }
  }

  recalcHeroStats(true);

  if (mergedMsgs.length > 0) {
    playSfx('merge');
    mergedMsgs.forEach(m => addLog(`✨ [MERGE] ${m}`, 'log-crit'));
  }

  document.getElementById('rewardModal').classList.remove('active');
  startFloor(state.floor + 1);
}

function openWeaponRewardModal(floor) {
  const modal = document.getElementById('rewardModal');
  const banner = document.getElementById('mergeBanner');
  banner.style.display = 'block';
  banner.textContent = `🏆 ปราบมินิบอสชั้น ${floor} สำเร็จ! รับสิทธิ์เลือกอาวุธระดับตำนาน!`;

  document.getElementById('rewardTitle').textContent = '⚔️ เลือกการ์ดอาวุธ 1 ชิ้น';
  document.getElementById('rewardSub').textContent = 'อาวุธใหม่จะเปลี่ยนรูปลักษณ์ สกิลช่อง 4 และเสริมพลังมหาศาล หรือจะใช้อาวุธเดิมต่อก็ได้';

  const tierMap = {
    5: ['knight_sword', 'arcane_staff', 'shadow_dagger'],
    10: ['blood_axe', 'thunder_spear', 'holy_mace'],
    15: ['demon_katana', 'astral_tome', 'excalibur']
  };
  const container = document.getElementById('cardChoices');
  container.innerHTML = '';

  tierMap[floor].forEach(wk => {
    const w = WEAPONS[wk];
    const div = document.createElement('div');
    div.className = 'choice-card weapon-card';

    const cvs = document.createElement('canvas');
    cvs.width = 32; cvs.height = 32;
    cvs.className = 'card-pixel-art';
    renderIconToCanvas(cvs, w.icon);

    div.innerHTML = `
      <div class="choice-tier">การ์ดอาวุธบอส ชั้น ${floor}</div>
      <div class="choice-name" style="color:#ffd166">${w.name}</div>
      <div class="choice-stats">${w.desc}</div>
    `;
    div.insertBefore(cvs, div.querySelector('.choice-name'));

    div.onclick = () => {
      state.hero.weapon = w;
      recalcHeroStats(true);
      playSfx('merge');
      addLog(`⚔️ สวมใส่อาวุธใหม่: ${w.name}!`, 'log-crit');
      document.getElementById('rewardModal').classList.remove('active');
      startFloor(state.floor + 1);
    };
    container.appendChild(div);
  });

  const keep = document.createElement('button');
  keep.className = 'btn-primary';
  keep.style.gridColumn = '1 / -1';
  keep.style.marginTop = '4px';
  keep.textContent = `✋ ไม่เปลี่ยนอาวุธ (ใช้ ${state.hero.weapon.name} ต่อ)`;
  keep.onclick = () => {
    addLog(`✋ เลือกใช้อาวุธเดิมต่อ: ${state.hero.weapon.name}`, 'log-sys');
    document.getElementById('rewardModal').classList.remove('active');
    startFloor(state.floor + 1);
  };
  container.appendChild(keep);

  modal.classList.add('active');
}

function continueEndless() {
  document.getElementById('endModal').classList.remove('active');
  state.endless = true;
  addLog('♾️ เข้าสู่ ENDLESS MODE! ศัตรูจะแข็งแกร่งขึ้นเรื่อยๆ บอสกลับมาทุก 5 ชั้น', 'log-crit');
  openCardRewardModal();
}

function handleDefeat() {
  state.gameOver = true;
  isBusy = false;
  showEndModal(false);
}

function showEndModal(victory) {
  const modal = document.getElementById('endModal');
  document.getElementById('btnContinue').style.display = (victory && !state.endless) ? 'inline-block' : 'none';
  const h = state.hero;
  document.getElementById('endTitle').textContent = victory ? '👑 ชัยชนะอันยิ่งใหญ่! พิชิตจอมมารสำเร็จ!' : '💀 ผู้กล้าพ่ายแพ้ในดันเจี้ยน';
  document.getElementById('endTitle').style.color = victory ? '#facc15' : '#ff5470';
  document.getElementById('endSub').textContent = victory
    ? 'คุณฝ่าฟันดันเจี้ยนทั้ง 20 ชั้นและโค่นจอมมารมาลาคอร์ลงได้! เล่นต่อใน Endless Mode ได้เลย'
    : (state.floor > 20 ? `Endless Mode: คุณไปได้ถึงชั้นที่ ${state.floor}!` : `คุณไปได้ถึงชั้นที่ ${state.floor} / 20 — ลองจัดคอมโบการ์ดใหม่ดูอีกครั้ง!`);

  const t3Count = h.cards.filter(c => c.tier === 3).length;
  const t2Count = h.cards.filter(c => c.tier === 2).length;
  document.getElementById('endSummary').innerHTML = `
    <b>ชั้นสูงสุด:</b> ${state.floor}${state.floor > 20 ? ' (Endless)' : ' / 20'}<br>
    <b>อาวุธสุดท้าย:</b> ${h.weapon.name}<br>
    <b>ค่าพลังหลัก:</b> STR ${h.str} | INT ${h.int} | VIT ${h.vit} | AGI ${h.agi} | DEX ${h.dex} | LUK ${h.luk}<br>
    <b>พลังโจมตี:</b> ATK ${h.atk} / MATK ${h.matk} | <b>SPD:</b> ${h.spd} | <b>CRIT:</b> ${h.critRate}%<br>
    <b>การ์ดรวมร่าง:</b> ขั้น 3 (${t3Count} ใบ) | ขั้น 2 (${t2Count} ใบ)
  `;
  modal.classList.add('active');
}

/* 7. UI */
function renderIconToCanvas(cvs, iconKey) {
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, cvs.width, cvs.height);
  const ic = WEAPON_ICONS[iconKey] || WEAPON_ICONS.rusty;
  drawPixelGrid(ctx, ic.g, ic.pal, 4, 4, 3, false);
}

function addLog(msg, cls = '') {
  const box = document.getElementById('combatLog');
  const div = document.createElement('div');
  div.className = `log-line ${cls}`;
  div.textContent = msg;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function updateUI() {
  const h = state.hero, e = state.enemy, f = state.floor;

  const badge = document.getElementById('floorBadge');
  badge.textContent = `ชั้น ${f}${f > 20 ? ' ♾️' : ' / 20'}`;
  badge.className = `floor-badge ${(e && e.isBoss) ? 'boss' : ''}`;
  const biome = BIOMES.find(b => f <= b.max) || BIOMES[3];
  document.getElementById('biomeName').textContent = biome.name;
  document.getElementById('battleCountTag').textContent = `ชนะ: ${state.wins} ด่าน | 💰 ${h.gold || 0}G`;

  document.getElementById('heroLvTag').textContent = `Power: ${h.atk + h.matk + h.def + h.spd}`;
  document.getElementById('heroHpBar').style.width = `${(h.hp / h.maxHp) * 100}%`;
  document.getElementById('heroHpText').textContent = `HP ${h.hp} / ${h.maxHp}${h.status.shield ? ` (🛡️${h.status.shield})` : ''}`;
  document.getElementById('heroMpBar').style.width = `${(h.mp / h.maxMp) * 100}%`;
  document.getElementById('heroMpText').textContent = `MP ${h.mp} / ${h.maxMp}`;
  document.getElementById('heroCtBar').style.width = `${Math.min(100, h.ct)}%`;
  renderStatusTags('heroStatus', h.status);

  if (e) {
    document.getElementById('enemyNameTag').textContent = `${e.isBoss ? '👑 ' : '👾 '}${e.name}`;
    document.getElementById('enemyTypeTag').textContent = e.type;
    document.getElementById('enemyHpBar').style.width = `${(e.hp / e.maxHp) * 100}%`;
    document.getElementById('enemyHpText').textContent = `HP ${e.hp} / ${e.maxHp}`;
    document.getElementById('enemyCtBar').style.width = `${Math.min(100, e.ct)}%`;
    document.getElementById('enemyStatMini').textContent = `ATK:${e.atk} MATK:${e.matk} DEF:${e.def} SPD:${e.spd}`;
    renderStatusTags('enemyStatus', e.status);
  }

  const q = computeTurnQueuePreview();
  document.getElementById('turnQueue').innerHTML = q.map((who, i) => `
    <span class="turn-chip ${who} ${i === 0 ? 'first' : ''}">${i === 0 ? '▶ ' : ''}${who === 'hero' ? 'ผู้กล้า' : 'ศัตรู'}</span>
  `).join('');

  document.getElementById('turnBanner').textContent = state.waitingPlayer
    ? '⚔️ เทิร์นของคุณ — เลือกการกระทำ'
    : '⏳ กำลังดำเนินเทิร์น...';

  document.getElementById('actionsGrid').innerHTML = SKILLS.map((rawSk, idx) => {
    const sk = resolveSkill(rawSk);
    const locked = sk._locked;
    const disabled = !state.waitingPlayer || isBusy || h.mp < sk.cost || locked;
    const ultClass = sk._ult ? ' ult-slot' : '';
    let costHtml = '';
    if (locked) {
      costHtml = `<span class="act-cost" style="color:#666">🔒 LOCKED</span>`;
    } else if (sk.cost > 0) {
      costHtml = `<span class="act-cost">-${sk.cost} MP</span>`;
    } else if (sk.mpGain) {
      costHtml = `<span class="act-cost gain">+${sk.mpGain} MP</span>`;
    } else {
      costHtml = `<span class="act-cost" style="color:#fbbf24">FREE</span>`;
    }
    const descText = typeof sk.desc === 'function' ? sk.desc() : (sk.desc || '');
    return `
      <button class="act-btn${ultClass}" ${disabled ? 'disabled' : ''} onclick="playerAction('${rawSk.id}')">
        <div class="act-name"><span>${idx + 1}. ${sk.name}</span>${costHtml}</div>
        <div class="act-desc">${descText}</div>
      </button>`;
  }).join('');

  const classBox = document.getElementById('classInfoBox');
  if (!h.classes || h.classes.length === 0) {
    classBox.innerHTML = `
      <div class="class-info-box" style="border-color:#524b7a;background:#1f1b33">
        <div class="class-title-row">
          <span class="class-name" style="color:#a7a9be">ยังไม่เลือกอาชีพ</span>
          <span class="class-tier-tag" style="background:#524b7a">ผ่านชั้น 7</span>
        </div>
        <div class="class-passive" style="color:#a7a9be;border-color:#524b7a">ต้นเกม: สกิลช่อง 2, 3 ล็อก — เลือกอาชีพที่ชั้น 7 เพื่อปลดล็อก</div>
      </div>`;
  } else {
    const label = getClassLabel();
    if (label) {
      const skillsHtml = getClassSkills().map(s => `<div style="font-size:11px;color:#cbd5e1">• <b style="color:${label.color}">${s.name}</b> (${s.cost}MP)</div>`).join('');
      const ult = getUltimateSkill();
      const ultHtml = ult ? `<div style="font-size:11.5px;color:#ffba08;margin-top:4px;border-top:1px solid #fb7185;padding-top:4px">👑 <b>${ult.name}</b> (${ult.cost}MP)</div>` : '<div style="font-size:11px;color:#a7a9be;margin-top:4px">👑 Ultimate จะปลดล็อกเมื่อเลือกอาชีพที่ 2 (ชั้น 14)</div>';
      classBox.innerHTML = `
        <div class="class-info-box" style="border-color:${label.color}">
          <div class="class-title-row">
            <span class="class-name" style="color:${label.color}">${label.name}</span>
            <span class="class-tier-tag" style="background:${label.color}">${label.tier}</span>
          </div>
          <div class="class-passive">✨ <b>${label.passive.name}</b>: ${label.passive.desc}</div>
          <div class="class-skills-mini">${skillsHtml}</div>
          ${ultHtml}
        </div>`;
      const miniCvs = document.createElement('canvas');
      miniCvs.width = 40; miniCvs.height = 40;
      miniCvs.style.cssText = 'image-rendering:pixelated;float:right;margin-left:8px;';
      drawHeroSprite(miniCvs.getContext('2d'), h.classes, 4, 6, 2.0, null, 0);
      classBox.querySelector('.class-info-box').prepend(miniCvs);
    }
  }

  document.getElementById('mainStatsGrid').innerHTML = [
    ['STR', h.str], ['INT', h.int], ['VIT', h.vit],
    ['AGI', h.agi], ['DEX', h.dex], ['LUK', h.luk]
  ].map(([k, v]) => `<div class="stat-pill"><span>${k}</span><span>${v}</span></div>`).join('');

  document.getElementById('subStatsGrid').innerHTML = [
    ['ATK / MATK', `${h.atk} / ${h.matk}`],
    ['DEF / MDEF', `${h.def} / ${h.mdef}`],
    ['SPD (ความเร็ว)', `${h.spd}`],
    ['CRIT Rate', `${h.critRate}%`],
    ['CRIT DMG', `${h.critDmg}%`],
    ['Hit / หลบหลีก', `${h.hitRate}% / ${h.evasion}%`],
    ['Effect Hit', `${h.effHit}%`],
    ['Effect RES', `${h.effRes}%`]
  ].map(([k, v]) => `<div class="sub-row"><span>${k}</span><span>${v}</span></div>`).join('');

  document.getElementById('eqWeaponName').textContent = h.weapon.name;
  document.getElementById('eqWeaponDesc').textContent = h.weapon.desc;
  renderIconToCanvas(document.getElementById('weaponIconCanvas'), h.weapon.icon);

  const invEl = document.getElementById('cardsInv');
  if (h.cards.length === 0) {
    invEl.innerHTML = `<div style="grid-column:1/-1;color:var(--muted);font-size:12px;text-align:center;padding:10px;">ยังไม่มีการ์ด — ชนะการต่อสู้เพื่อรับการ์ด!</div>`;
  } else {
    const grouped = [];
    for (const c of h.cards) {
      let g = grouped.find(x => x.id === c.id && x.tier === c.tier);
      if (!g) { g = { id:c.id, tier:c.tier, count:0 }; grouped.push(g); }
      g.count++;
    }
    grouped.sort((a, b) => b.tier - a.tier || b.count - a.count);
    invEl.innerHTML = grouped.map(g => {
      const def = CARD_DEFS.find(d => d.id === g.id);
      return `
        <div class="inv-card tier-${g.tier}">
          <div class="inv-card-top">
            <span style="color:${def.color}">${def.name}</span>
            <span class="tier-badge">★${g.tier}${g.tier < 3 ? ` (${g.count}/3)` : ' MAX'}</span>
          </div>
          <div style="color:#cbd5e1;font-size:10px;">${def.desc(g.tier)} ${g.count > 1 ? `<b>(x${g.count})</b>` : ''}</div>
        </div>`;
    }).join('');
  }
}

function renderStatusTags(elId, st) {
  const el = document.getElementById(elId);
  const map = {
    poison:{ label:'☠️ พิษ', cls:'st-poison' },
    burn:{ label:'🔥 เผาไหม้', cls:'st-burn' },
    bleed:{ label:'🩸 เลือดไหล', cls:'st-bleed' },
    stun:{ label:'⚡ สตั๊น', cls:'st-stun' },
    defdown:{ label:'💔 DEF-', cls:'st-defdown' },
    guard:{ label:'🛡️ ตั้งรับ', cls:'st-guard' },
    shield:{ label:'🛡️ โล่', cls:'st-guard' },
    buff_atk:{ label:'⬆️ ATK+', cls:'st-guard' },
    buff_matk:{ label:'⬆️ MATK+', cls:'st-guard' },
    buff_def:{ label:'⬆️ DEF+', cls:'st-guard' },
    buff_spd:{ label:'⬆️ SPD+', cls:'st-guard' },
    buff_crit:{ label:'⬆️ CRIT+', cls:'st-guard' },
    lifesteal_buff:{ label:'🩸 LS', cls:'st-poison' },
    counter:{ label:'↩️ Counter', cls:'st-guard' },
    iron_fortress:{ label:'🏰 Iron', cls:'st-guard' },
    evade_next:{ label:'💨 Evade', cls:'st-guard' },
    immortal:{ label:'✨ อมตะ', cls:'st-stun' },
    heal_regen:{ label:'💚 Regen', cls:'st-poison' },
    debuff_immune:{ label:'🛡️ ต้านดีบัฟ', cls:'st-guard' },
    double_turn:{ label:'⚡ x2', cls:'st-stun' },
    skeleton:{ label:'💀 โครงกระดูก', cls:'st-guard' },
    confuse:{ label:'😵 สับสน', cls:'st-stun' },
    atk_down:{ label:'⬇️ ATK-', cls:'st-defdown' },
    mdef_down:{ label:'⬇️ MDEF-', cls:'st-defdown' },
    slow:{ label:'⬇️ SPD-', cls:'st-defdown' },
    shield_acid:{ label:'☠️ โล่กรด', cls:'st-poison' },
    rune_mark:{ label:'🔮 ตราเวท', cls:'st-guard' },
    gold_shield:{ label:'💰 โล่ทอง', cls:'st-guard' },
    berserk_atk:{ label:'🩸 Berserk', cls:'st-stun' }
  };
  el.innerHTML = Object.keys(st).map(k => {
    const m = map[k];
    if (!m) return '';
    const v = st[k];
    const dur = (typeof v === 'number' && v !== 1 && v < 90) ? ` (${v})` : '';
    return `<span class="status-badge ${m.cls}">${m.label}${dur}</span>`;
  }).join('');
}