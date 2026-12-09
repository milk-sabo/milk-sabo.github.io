/* CLASS SYSTEM DATA */
/* ============================================================
 * CLASS SYSTEM — 10 Main Classes + 45 Fusion + 10 Pure
 * ============================================================ */

function resolveDmgSource(h, src) {
  if (src === 'atk') return h.atk;
  if (src === 'matk') return h.matk;
  if (src === 'atk+def') return h.atk + h.def;
  if (src === 'atk+matk') return h.atk + h.matk;
  if (src === 'matk+maxhp') return h.matk + h.maxHp * 0.5;
  if (src === 'spd+matk') return h.spd * 2 + h.matk;
  if (src === 'luk') return h.luk * 3 + h.atk * 0.5;
  if (src === 'maxhp') return h.maxHp * 0.15;
  return h.atk;
}

function getBuffedStat(h, stat) {
  let v = h[stat];
  if (stat === 'atk') {
    if (h.status.buff_atk) v *= 1.5;
    if (h.status.berserk_atk) v *= (1 + h.status.berserk_atk / 100);
  }
  if (stat === 'matk') {
    if (h.status.buff_matk) v *= 1.5;
    if (h.status.berserk_atk) v *= (1 + h.status.berserk_atk / 100);
  }
  if (stat === 'def' || stat === 'mdef') {
    if (h.status.buff_def) v *= 1.5;
    if (h.status.iron_fortress) v *= 1.5;
  }
  if (stat === 'spd') {
    if (h.status.buff_spd) v *= 1.5;
    if (h.status.slow) v *= 0.5;
  }
  if (stat === 'critRate') {
    if (h.status.buff_crit) v += 25;
  }
  return Math.round(v);
}

function dealDamage(h, e, pwr, defType, opts = {}) {
  const pierce = opts.pierce || 0;
  let defV = defType === 'mdef' ? e.mdef : (defType === 'hybrid' ? (e.def + e.mdef) / 2 : e.def);
  defV *= (1 - pierce);
  if (opts.ignoreDef) defV = 0;

  let totalDmg = 0, anyCrit = false;
  const hits = opts.hits || 1;
  const critBonus = opts.critBonus || 0;
  const critDmgBonus = opts.critDmgBonus || 0;
  const forceCrit = opts.forceCrit || false;
  const noMiss = opts.noMiss || false;

  if (!noMiss) {
    const hitChance = Math.min(99, h.hitRate - Math.floor(e.spd * 0.25));
    if (Math.random() * 100 > hitChance) {
      playSfx('miss');
      spawnFloat(355, 115, 'MISS!', '#94a3b8');
      addLog(`ผู้กล้าใช้ ${opts.skillName || 'สกิล'} แต่ศัตรูหลบได้!`, 'log-hero');
      return { dmg: 0, isCrit: false, missed: true };
    }
  }

  for (let i = 0; i < hits; i++) {
    let critR = getBuffedStat(h, 'critRate') + critBonus;
    if (forceCrit) critR = 100;
    let critD = h.critDmg + critDmgBonus;
    let defForCalc = defV;
    if (e.status.defdown) defForCalc *= 0.65;
    const r = calcDamage(pwr, defForCalc, critR, critD, false, false);
    totalDmg += r.dmg;
    anyCrit = anyCrit || r.isCrit;
  }

  e.hp = Math.max(0, e.hp - totalDmg);
  anim.enemyFlash = 12;
  playSfx(opts.snd || (anyCrit ? 'crit' : 'hit'));
  const particleColor = opts.color || (anyCrit ? '#facc15' : '#ffffff');
  spawnParticles(355, 160, particleColor, anyCrit ? 18 : 10);
  spawnFloat(355, 115, `${anyCrit ? 'CRIT! ' : ''}-${totalDmg}`, anyCrit ? '#facc15' : '#ffffff');
  addLog(`ผู้กล้าใช้ ${opts.skillName || 'สกิล'} ทำดาเมจ ${totalDmg}${anyCrit ? ' (คริติคอล!)' : ''}`, anyCrit ? 'log-crit' : 'log-hero');

  const lsTotal = h.lifesteal + (h.status.lifesteal_buff ? h.status.lifesteal_buff * 100 : 0) + (opts.lifestealBonus || 0);
  if (lsTotal > 0 && totalDmg > 0) {
    const ls = Math.max(1, Math.round(totalDmg * (lsTotal / 100)));
    h.hp = Math.min(h.maxHp, h.hp + ls);
    spawnFloat(125, 130, `+${ls}`, '#52b788');
  }

  return { dmg: totalDmg, isCrit: anyCrit, missed: false };
}

function applyStatusToEnemy(h, e, statusType, baseChance, duration) {
  return tryApplyStatus(h, e, statusType, baseChance, duration, false);
}

function applySelfBuff(h, buffType, duration, value) {
  if (value !== undefined) {
    h.status[buffType] = value;
  } else {
    h.status[buffType] = Math.max(h.status[buffType] || 0, duration);
  }
  const names = {
    buff_atk:'ATK+', buff_matk:'MATK+', buff_def:'DEF+', buff_spd:'SPD+',
    buff_crit:'CRIT+', lifesteal_buff:'Lifesteal', counter:'Counter',
    immortal:'อมตะ', iron_fortress:'Iron Fortress', evade_next:'หลบหลีก',
    shield:'โล่', shield_acid:'โล่กรด', heal_regen:'Regen',
    mp_regen_buff:'MP Regen', confuse_immune:'ต้านConfuse', debuff_immune:'ต้านดีบัฟ',
    double_turn:'เบิ้ลเทิร์น', berserk_atk:'Berserk'
  };
  const cols = {
    buff_atk:'#ef4444', buff_matk:'#38bdf8', buff_def:'#7dd3fc', buff_spd:'#facc15',
    buff_crit:'#fb7185', lifesteal_buff:'#52b788', counter:'#a855f7',
    immortal:'#fde047', iron_fortress:'#7dd3fc', evade_next:'#94a3b8',
    shield:'#38bdf8', shield_acid:'#52b788', heal_regen:'#52b788',
    mp_regen_buff:'#3da9fc', confuse_immune:'#fde047', debuff_immune:'#fde047',
    double_turn:'#fb7185', berserk_atk:'#ef4444'
  };
  const label = names[buffType] || buffType;
  const col = cols[buffType] || '#fff';
  let text = label;
  if (typeof h.status[buffType] === 'number') text += ` (${h.status[buffType]})`;
  spawnFloat(120, 90, text, col);
  addLog(`✨ ผู้กล้าได้รับบัฟ: ${label}`, 'log-sys');
}

function healHero(h, amount, label) {
  label = label || 'ฮีล';
  const before = h.hp;
  h.hp = Math.min(h.maxHp, h.hp + amount);
  const real = h.hp - before;
  playSfx('heal');
  spawnParticles(125, 165, '#52b788', 14);
  spawnFloat(125, 110, `+${real} ${label}`, '#52b788');
  addLog(`✨ ผู้กล้า${label} +${real} HP`, 'log-heal');
}

function payHpCost(h, percent, label) {
  label = label || 'เสีย HP';
  const cost = Math.max(1, Math.round(h.maxHp * percent / 100));
  if (h.status.immortal && h.hp - cost < 1) {
    h.hp = 1;
    spawnFloat(125, 100, 'อมตะ!', '#fde047');
    return 0;
  }
  h.hp = Math.max(1, h.hp - cost);
  spawnFloat(125, 100, `-${cost} (${label})`, '#ff4d6d');
  addLog(`⚠️ จ่าย HP ${cost} (${label})`, 'log-enemy');
  return cost;
}

function summonSkeleton(h, count) {
  count = count || 1;
  if (!h.status.skeleton) h.status.skeleton = 0;
  const max = 3;
  const room = max - h.status.skeleton;
  const add = Math.min(count, room);
  if (add <= 0) return 0;
  h.status.skeleton += add;
  spawnFloat(120, 70, `+${add} โครงกระดูก`, '#cbd5e1');
  addLog(`💀 อัญเชิญโครงกระดูก ${add} ตัว (รวม ${h.status.skeleton})`, 'log-sys');
  return add;
}

function skeletonAttack(h, e) {
  if (!h.status.skeleton || h.status.skeleton <= 0) return;
  const kingMult = h.status.sk_king ? 2 : 1;
  const dmg = Math.round((h.matk * 0.5 + h.int * 1.5) * h.status.skeleton * kingMult);
  e.hp = Math.max(0, e.hp - dmg);
  anim.enemyFlash = 8;
  playSfx('hit');
  spawnParticles(355, 160, '#cbd5e1', 8);
  spawnFloat(340, 100, `💀 -${dmg}`, '#cbd5e1');
  addLog(`💀 โครงกระดูก (${h.status.skeleton}) โจมตี -${dmg}`, 'log-hero');
}

/* ============== 10 MAIN CLASSES ============== */
const CLASS_DEFS = {
  knight: {
    id:'knight', name:'Knight (อัศวิน)', short:'Knight', color:'#7dd3fc',
    cat:'Melee & Tank',
    statText:'VIT หลัก / STR รอง — HP, DEF, MDEF, EffRES สูงสุด (SPD ต่ำ)',
    statBonus: { vit:6, str:4, flatHp:80, flatDef:10, flatMdef:8, flatEffRes:18, flatSpd:-2 },
    passive: { id:'iron_wall', name:'ปราการเหล็ก', desc:'เริ่มต่อสู้พร้อมโล่ 25% Max HP' },
    skills: [
      { id:'cs_knight_1', name:'🛡️ Shield Bash', cost:12, kind:'phys',
        desc:()=>`กายภาพ (ATK+DEF) โอกาสสตั๊น 1 เทิร์น`,
        execute:(h,e)=>{ const pwr=h.atk+h.def; const r=dealDamage(h,e,pwr,'def',{skillName:'Shield Bash',color:'#7dd3fc'}); if(!r.missed){ applyStatusToEnemy(h,e,'stun',55,1); } finishHeroAction(); }
      },
      { id:'cs_knight_2', name:'⚔️ Iron Fortress', cost:20, kind:'buff',
        desc:()=>`+50% DEF/MDEF 2 เทิร์น + สะท้อนดาเมจ 40%`,
        execute:(h,e)=>{ applySelfBuff(h,'iron_fortress',2); applySelfBuff(h,'counter',2); spawnParticles(125,160,'#7dd3fc',16); finishHeroAction(); }
      }
    ]
  },
  berserker: {
    id:'berserker', name:'Berserker (เบอร์เซิร์กเกอร์)', short:'Berserker', color:'#ef4444',
    cat:'Melee & Tank',
    statText:'STR หลัก / VIT รอง — ATK, CRIT DMG, HP สูง (DEF ต่ำ, MP น้อย)',
    statBonus: { str:7, vit:4, flatAtk:12, flatCritDmg:25, flatHp:40, flatMp:-15, flatDef:-3 },
    passive: { id:'blood_rage', name:'เลือดคลั่ง', desc:'ยิ่ง HP หายมาก เพิ่ม ATK/CRIT DMG' },
    skills: [
      { id:'cs_berserk_1', name:'🪓 Reckless Cleave', cost:0, kind:'phys',
        desc:()=>`จ่าย HP 15% ฟาด 220% ATK (HP น้อยดาเมจสูง)`,
        execute:(h,e)=>{ payHpCost(h,15,'Reckless'); const lostPct=(1-h.hp/h.maxHp)*100; const bonus=1+lostPct/100; const pwr=h.atk*2.2*bonus; dealDamage(h,e,pwr,'def',{skillName:'Reckless Cleave',color:'#ef4444'}); finishHeroAction(); }
      },
      { id:'cs_berserk_2', name:'🩸 Bloodthirst', cost:18, kind:'buff',
        desc:()=>`ดูดเลือด 30% 3 เทิร์น`,
        execute:(h,e)=>{ applySelfBuff(h,'lifesteal_buff',3,30); spawnParticles(125,160,'#ef4444',12); finishHeroAction(); }
      }
    ]
  },
  sniper: {
    id:'sniper', name:'Sniper (มือปืนซุ่มยิง)', short:'Sniper', color:'#f59e0b',
    cat:'Ranged & Stealth',
    statText:'DEX หลัก / AGI รอง — CRIT Rate, ATK, Effect Hit ดี (ไม่พลาด)',
    statBonus: { dex:7, agi:4, flatCrit:12, flatAtk:8, flatEffHit:15, flatHit:10 },
    passive: { id:'eagle_eye', name:'สายตาเหยี่ยว', desc:'โจมตีเจาะเกราะ 25% และไม่พลาด' },
    skills: [
      { id:'cs_sniper_1', name:'🎯 Headshot', cost:16, kind:'phys',
        desc:()=>`ยิงเดียว ถ้าคริต +50% CRIT DMG`,
        execute:(h,e)=>{ const critDmgBonus=(Math.random()*100<getBuffedStat(h,'critRate'))?50:0; const pwr=h.atk*1.6; dealDamage(h,e,pwr,'def',{skillName:'Headshot',color:'#f59e0b',pierce:0.25,noMiss:true,critDmgBonus}); finishHeroAction(); }
      },
      { id:'cs_sniper_2', name:'🔥 Rapid Fire', cost:14, kind:'phys',
        desc:()=>`ยิง 3 นัด 70% ATK คริตแยก`,
        execute:(h,e)=>{ const pwr=h.atk*0.7; dealDamage(h,e,pwr,'def',{skillName:'Rapid Fire',color:'#f59e0b',pierce:0.25,noMiss:true,hits:3}); finishHeroAction(); }
      }
    ]
  },
  assassin: {
    id:'assassin', name:'Assassin (นักฆ่า)', short:'Assassin', color:'#a855f7',
    cat:'Ranged & Stealth',
    statText:'AGI หลัก / LUK, DEX รอง — SPD สูงสุด, CRIT Rate ดี, หลบหลีกดี',
    statBonus: { agi:7, luk:4, dex:3, flatSpd:8, flatCrit:10, flatEva:10 },
    passive: { id:'shadow_assault', name:'จู่โจมเงา', desc:'เทิร์นแรก +30% CRIT Rate และ +30% SPD' },
    skills: [
      { id:'cs_assassin_1', name:'🗡️ Lacerate', cost:12, kind:'phys',
        desc:()=>`ฟัน + เลือดไหล 3 เทิร์น (เจาะ 50%)`,
        execute:(h,e)=>{ const pwr=h.atk*1.2; const r=dealDamage(h,e,pwr,'def',{skillName:'Lacerate',color:'#a855f7',pierce:0.5}); if(!r.missed){ applyStatusToEnemy(h,e,'bleed',75,3); } finishHeroAction(); }
      },
      { id:'cs_assassin_2', name:'👁️ Shadow Step', cost:14, kind:'buff',
        desc:()=>`ดาเมจ + หลบ 100% ครั้งถัดไป`,
        execute:(h,e)=>{ const pwr=h.atk*1.0; dealDamage(h,e,pwr,'def',{skillName:'Shadow Step',color:'#a855f7',noMiss:true}); applySelfBuff(h,'evade_next',1); finishHeroAction(); }
      }
    ]
  },
  mage: {
    id:'mage', name:'Mage (นักเวทย์)', short:'Mage', color:'#38bdf8',
    cat:'Magic & Summon',
    statText:'INT หลัก / DEX รอง — MATK, Max MP สูงสุด, MDEF ดี (HP/DEF ต่ำ)',
    statBonus: { int:7, dex:3, flatMatk:14, flatMp:25, flatMdef:6, flatHp:-20 },
    passive: { id:'mana_flow', name:'กระแสเวทย์', desc:'ฟื้น MP 10% Max MP ทุกจบเทิร์น' },
    skills: [
      { id:'cs_mage_1', name:'☄️ Ignite Bolt', cost:14, kind:'magic',
        desc:()=>`เวท 175% MATK + โอกาสเผาไหม้`,
        execute:(h,e)=>{ const pwr=h.matk*1.75; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Ignite Bolt',color:'#fb8500',pierce:0.4}); if(!r.missed){ applyStatusToEnemy(h,e,'burn',55,3); } finishHeroAction(); }
      },
      { id:'cs_mage_2', name:'🌌 Arcane Meteor', cost:32, kind:'magic',
        desc:()=>`เวท 250% MATK ถ้าศัตรูติดธาตุ +30%`,
        execute:(h,e)=>{ let mult=2.5; if(e.status.burn||e.status.poison||e.status.bleed) mult*=1.3; const pwr=h.matk*mult; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Arcane Meteor',color:'#c084fc',pierce:0.5}); if(!r.missed){ applyStatusToEnemy(h,e,'burn',65,3); } finishHeroAction(); }
      }
    ]
  },
  necromancer: {
    id:'necromancer', name:'Necromancer (เนโครแมนเซอร์)', short:'Necro', color:'#84cc16',
    cat:'Magic & Summon',
    statText:'INT หลัก / VIT รอง — Effect Hit สูงมาก, MATK/HP กลาง-สูง',
    statBonus: { int:5, vit:4, flatEffHit:25, flatMatk:8, flatHp:40 },
    passive: { id:'raise_dead', name:'ปลุกชีพ', desc:'เริ่มต่อสู้เรียกโครงกระดูก 1 ตัว (สะสมสูงสุด 3)' },
    skills: [
      { id:'cs_necro_1', name:'💀 Curse of Decay', cost:16, kind:'debuff',
        desc:()=>`ลด ATK/DEF ศัตรู 25% 3 เทิร์น`,
        execute:(h,e)=>{ applyStatusToEnemy(h,e,'atk_down',80,3); applyStatusToEnemy(h,e,'defdown',80,3); spawnParticles(355,160,'#84cc16',14); finishHeroAction(); }
      },
      { id:'cs_necro_2', name:'🩸 Soul Drain', cost:22, kind:'magic',
        desc:()=>`เวท MATK + ฮีล + โครงกระดูกตี`,
        execute:(h,e)=>{ const pwr=h.matk*1.5; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Soul Drain',color:'#84cc16'}); if(!r.missed){ const heal=Math.round(r.dmg*0.5); healHero(h,heal,'Soul Drain'); skeletonAttack(h,e); } finishHeroAction(); }
      }
    ]
  },
  cleric: {
    id:'cleric', name:'Cleric (นักบวช)', short:'Cleric', color:'#fde047',
    cat:'Support & Healer',
    statText:'VIT หลัก / INT รอง — EffRES สูงสุด, MDEF/HP สูง, MP ดี',
    statBonus: { vit:5, int:4, flatEffRes:25, flatMdef:8, flatHp:50, flatMp:15 },
    passive: { id:'blessing_light', name:'พรแห่งแสง', desc:'+25% EffRES + ฟื้น HP 5% ทุกเทิร์น' },
    skills: [
      { id:'cs_cleric_1', name:'✨ Divine Heal', cost:18, kind:'heal',
        desc:()=>`ฮีล (MATK+MaxHP) + ล้างดีบัฟทั้งหมด`,
        execute:(h,e)=>{ const heal=Math.round(h.matk*1.2+h.maxHp*0.18); healHero(h,heal,'Divine Heal'); ['poison','burn','bleed','defdown','atk_down','stun'].forEach(k=>delete h.status[k]); spawnFloat(120,80,'ล้างดีบัฟ!','#fde047'); finishHeroAction(); }
      },
      { id:'cs_cleric_2', name:'🌟 Holy Smite', cost:16, kind:'magic',
        desc:()=>`เวทแสง MATK + เกราะเล็กน้อย`,
        execute:(h,e)=>{ const pwr=h.matk*1.6; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Holy Smite',color:'#fde047',pierce:0.3}); if(!r.missed){ const sh=Math.round(h.maxHp*0.08); h.status.shield=(h.status.shield||0)+sh; spawnFloat(120,90,`โล่+${sh}`,'#38bdf8'); } finishHeroAction(); }
      }
    ]
  },
  bard: {
    id:'bard', name:'Bard (กวีพเนจร)', short:'Bard', color:'#f472b6',
    cat:'Support & Healer',
    statText:'AGI หลัก / INT, LUK รอง — SPD สูง, EffHit ดี, สมดุล',
    statBonus: { agi:5, int:3, luk:3, flatSpd:6, flatEffHit:10, flatHp:20, flatMp:10 },
    passive: { id:'tempo', name:'ท่วงทำนองเร่งจังหวะ', desc:'+15% SPD ตัวเอง, -10% SPD ศัตรู' },
    skills: [
      { id:'cs_bard_1', name:'🎵 Heroic Anthem', cost:18, kind:'buff',
        desc:()=>`+25% ATK/MATK/CRIT 3 เทิร์น`,
        execute:(h,e)=>{ applySelfBuff(h,'buff_atk',3); applySelfBuff(h,'buff_matk',3); applySelfBuff(h,'buff_crit',3); spawnParticles(125,160,'#f472b6',16); finishHeroAction(); }
      },
      { id:'cs_bard_2', name:'🎶 Discordant Note', cost:14, kind:'magic',
        desc:()=>`เวทจิต + โอกาสสับสน`,
        execute:(h,e)=>{ const pwr=h.matk*1.3; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Discordant Note',color:'#f472b6',pierce:0.3}); if(!r.missed){ applyStatusToEnemy(h,e,'confuse',60,2); } finishHeroAction(); }
      }
    ]
  },
  alchemist: {
    id:'alchemist', name:'Alchemist (นักเล่นแร่แปรธาตุ)', short:'Alchemist', color:'#10b981',
    cat:'Life Skill & Utility',
    statText:'INT หลัก / DEX รอง — EffHit สูงมาก, MP ดี, ATK/MATK ปานกลาง',
    statBonus: { int:5, dex:4, flatEffHit:20, flatMp:20, flatMatk:6, flatAtk:4 },
    passive: { id:'potion_bag', name:'กระเป๋านักปรุงยา', desc:'เริ่มต่อสู้ได้รับระเบิด/ยาสุ่ม 1 ชิ้น' },
    skills: [
      { id:'cs_alch_1', name:'🧪 Acid Flask', cost:14, kind:'magic',
        desc:()=>`เวท MATK + พิษ + ลด DEF`,
        execute:(h,e)=>{ const pwr=h.matk*1.4; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Acid Flask',color:'#10b981',pierce:0.3}); if(!r.missed){ applyStatusToEnemy(h,e,'poison',75,3); applyStatusToEnemy(h,e,'defdown',75,3); } finishHeroAction(); }
      },
      { id:'cs_alch_2', name:'⚗️ Elixir Mix', cost:24, kind:'buff',
        desc:()=>`ฟื้น HP+MP มาก หรือบัฟสุ่ม 2 อย่าง`,
        execute:(h,e)=>{ const roll=Math.random(); if(roll<0.5){ healHero(h,Math.round(h.maxHp*0.3),'Elixir'); h.mp=Math.min(h.maxMp,h.mp+Math.round(h.maxMp*0.3)); spawnFloat(125,100,'+MP','#3da9fc'); } else { const buffs=['buff_atk','buff_def','buff_spd','buff_crit','lifesteal_buff']; const picked=buffs.sort(()=>Math.random()-0.5).slice(0,2); picked.forEach(b=>applySelfBuff(h,b,3,b==='lifesteal_buff'?30:undefined)); } spawnParticles(125,160,'#10b981',14); finishHeroAction(); }
      }
    ]
  },
  merchant: {
    id:'merchant', name:'Merchant (พ่อค้า)', short:'Merchant', color:'#fbbf24',
    cat:'Life Skill & Utility',
    statText:'LUK หลัก / AGI, STR รอง — LUK สูงสุด (CRIT, หลบ, EffRES, ดรอปดี)',
    statBonus: { luk:8, agi:3, str:3, flatCrit:10, flatEva:8, flatEffRes:10, flatAtk:4 },
    passive: { id:'capitalism', name:'พลังแห่งทุนนิยม', desc:'+40% Gold ดรอป + ทุก 100G = +2% ATK/MATK' },
    skills: [
      { id:'cs_merch_1', name:'💰 Coin Toss', cost:0, kind:'phys',
        desc:()=>`โยนเหรียญ การันตีคริต 100%`,
        execute:(h,e)=>{ const pwr=h.atk*1.3+h.luk*1.5; dealDamage(h,e,pwr,'def',{skillName:'Coin Toss',color:'#fbbf24',forceCrit:true,pierce:0.3}); finishHeroAction(); }
      },
      { id:'cs_merch_2', name:'🤝 Bribe', cost:10, kind:'debuff',
        desc:()=>`ขโมย Gold + โอกาสสตั๊น`,
        execute:(h,e)=>{ const gold=Math.round(20+state.floor*5); h.gold=(h.gold||0)+gold; spawnFloat(125,90,`+${gold}G`,'#fbbf24'); const r=dealDamage(h,e,h.atk*0.5,'def',{skillName:'Bribe',color:'#fbbf24',noMiss:true}); if(!r.missed){ applyStatusToEnemy(h,e,'stun',45,1); } addLog(`💰 ขโมย Gold ${gold}`, 'log-crit'); finishHeroAction(); }
      }
    ]
  }
};

const MAIN_CLASS_IDS = ['knight','berserker','sniper','assassin','mage','necromancer','cleric','bard','alchemist','merchant'];

/* ============== FUSION CLASSES (45) + PURE (10) ============== */
const FUSION_DEFS = {
  'knight+berserker': { id:'knight+berserker', name:'Juggernaut (จอมพลังเกราะคลั่ง)', color:'#dc2626', cat:'Knight+Berserker',
    ult:{ id:'ult_jugg', name:'🔥 Crimson Fortress', cost:45, desc:()=>`เปลี่ยน Shield เป็น ATK 1 เทิร์น ฟาด (HP น้อยดาเมจสูง)`,
      execute:(h,e)=>{ const shieldVal=h.status.shield||0; delete h.status.shield; const lostPct=(1-h.hp/h.maxHp)*100; const bonus=1+lostPct/100+shieldVal/100; applySelfBuff(h,'buff_atk',1); const pwr=(h.atk+shieldVal*2)*3.0*bonus; dealDamage(h,e,pwr,'def',{skillName:'Crimson Fortress',color:'#dc2626',pierce:0.4}); finishHeroAction(); }
    }
  },
  'knight+sniper': { id:'knight+sniper', name:'Gunlance Vanguard (อัศวินหอกปืนใหญ่)', color:'#f59e0b', cat:'Knight+Sniper',
    ult:{ id:'ult_gunv', name:'💥 Siege Cannon', cost:42, desc:()=>`ยิงเจาะเกราะ 50% (ATK+DEF) + สตั๊นสูง`,
      execute:(h,e)=>{ const pwr=(h.atk+h.def)*2.8; const r=dealDamage(h,e,pwr,'def',{skillName:'Siege Cannon',color:'#f59e0b',pierce:0.5}); if(!r.missed){ applyStatusToEnemy(h,e,'stun',75,1); } finishHeroAction(); }
    }
  },
  'knight+assassin': { id:'knight+assassin', name:'Vanguard Shadow (องครักษ์เงา)', color:'#a855f7', cat:'Knight+Assassin',
    ult:{ id:'ult_vsh', name:'👁️ Phantom Counter', cost:40, desc:()=>`ลดดาเมจรับ 70% 2 เทิร์น + สวนกลับคริต+เลือดไหล`,
      execute:(h,e)=>{ applySelfBuff(h,'iron_fortress',2); h.status.counter_dmg=70; h.status.counter=2; const pwr=h.atk*1.8; const r=dealDamage(h,e,pwr,'def',{skillName:'Phantom Counter',color:'#a855f7',pierce:0.5,forceCrit:true}); if(!r.missed){ applyStatusToEnemy(h,e,'bleed',70,3); } finishHeroAction(); }
    }
  },
  'knight+mage': { id:'knight+mage', name:'Runic Paladin (อัศวินอักขระเวทย์)', color:'#7c3aed', cat:'Knight+Mage',
    ult:{ id:'ult_rpal', name:'🔮 Arcane Aegis', cost:48, desc:()=>`เปลี่ยน 50% MP เป็น Shield แล้วระเบิดเวท`,
      execute:(h,e)=>{ const mpUsed=Math.round(h.maxMp*0.5); h.mp=Math.max(0,h.mp-mpUsed); const sh=mpUsed*4; h.status.shield=(h.status.shield||0)+sh; spawnFloat(120,90,`โล่+${sh}`,'#38bdf8'); const pwr=h.matk*3.2; dealDamage(h,e,pwr,'mdef',{skillName:'Arcane Aegis',color:'#7c3aed',pierce:0.5}); finishHeroAction(); }
    }
  },
  'knight+necromancer': { id:'knight+necromancer', name:'Death Knight (อัศวินมรณะ)', color:'#16a34a', cat:'Knight+Necro',
    ult:{ id:'ult_dk', name:'💀 Graveyard Bastion', cost:44, desc:()=>`สังเวยโครงกระดูก ฮีล+โล่+ฟาดดาเมจมืด`,
      execute:(h,e)=>{ const sk=h.status.skeleton||0; if(sk>0){ h.status.skeleton=0; const heal=sk*Math.round(h.maxHp*0.12); healHero(h,heal,'Graveyard'); const sh=sk*Math.round(h.maxHp*0.1); h.status.shield=(h.status.shield||0)+sh; const pwr=(h.matk+h.atk)*2.0*sk; dealDamage(h,e,pwr,'hybrid',{skillName:'Graveyard Bastion',color:'#16a34a',pierce:0.4}); } else { dealDamage(h,e,h.matk*1.5,'mdef',{skillName:'Graveyard Bastion',color:'#16a34a'}); } finishHeroAction(); }
    }
  },
  'knight+cleric': { id:'knight+cleric', name:'Templar (เทมพลาร์ศักดิ์สิทธิ์)', color:'#facc15', cat:'Knight+Cleric',
    ult:{ id:'ult_tmp', name:'✨ Divine Sanctuary', cost:46, desc:()=>`ฮีล 35% + ล้างดีบัฟ + โล่ใหญ่ + สะท้อนแสง 2 เทิร์น`,
      execute:(h,e)=>{ healHero(h,Math.round(h.maxHp*0.35),'Sanctuary'); ['poison','burn','bleed','defdown','atk_down','stun','confuse'].forEach(k=>delete h.status[k]); h.status.shield=(h.status.shield||0)+Math.round(h.maxHp*0.2); applySelfBuff(h,'counter',2); spawnParticles(125,160,'#facc15',24); const pwr=h.matk*1.5; dealDamage(h,e,pwr,'mdef',{skillName:'Divine Sanctuary',color:'#facc15',pierce:0.4}); finishHeroAction(); }
    }
  },
  'knight+bard': { id:'knight+bard', name:'Bannerlord (ขุนพลธงศึก)', color:'#ec4899', cat:'Knight+Bard',
    ult:{ id:'ult_ban', name:'🚩 Rallying Cry', cost:42, desc:()=>`+40% DEF/SPD/ATK 3 เทิร์น + โล่`,
      execute:(h,e)=>{ applySelfBuff(h,'buff_def',3); applySelfBuff(h,'buff_spd',3); applySelfBuff(h,'buff_atk',3); h.status.shield=(h.status.shield||0)+Math.round(h.maxHp*0.15); spawnParticles(125,160,'#ec4899',18); finishHeroAction(); }
    }
  },
  'knight+alchemist': { id:'knight+alchemist', name:'Steam Tank (ปราการไอน้ำ)', color:'#059669', cat:'Knight+Alchemist',
    ult:{ id:'ult_st', name:'🛡️ Corrosive Shield', cost:40, desc:()=>`โล่กรด 3 เทิร์น ศัตรูตีจะติดพิษ+ลด ATK/DEF`,
      execute:(h,e)=>{ applySelfBuff(h,'shield_acid',3); h.status.shield=(h.status.shield||0)+Math.round(h.maxHp*0.2); spawnParticles(125,160,'#059669',18); finishHeroAction(); }
    }
  },
  'knight+merchant': { id:'knight+merchant', name:'Gilded Guardian (ผู้พิทักษ์ทองคำ)', color:'#eab308', cat:'Knight+Merchant',
    ult:{ id:'ult_gg', name:'💰 Golden Wall', cost:30, desc:()=>`จ่าย Gold สร้างเกราะหนา + คืน Gold เมื่อโดนตี`,
      execute:(h,e)=>{ const goldCost=50+state.floor*5; if((h.gold||0)>=goldCost){ h.gold-=goldCost; const sh=goldCost*4; h.status.shield=(h.status.shield||0)+sh; h.status.gold_shield=2; spawnFloat(120,90,`โล่ทอง+${sh}`,'#eab308'); spawnParticles(125,160,'#eab308',18); } else { addLog('Gold ไม่พอ! ใช้โล่เล็กแทน','log-sys'); h.status.shield=(h.status.shield||0)+Math.round(h.maxHp*0.1); } finishHeroAction(); }
    }
  },
  'berserker+sniper': { id:'berserker+sniper', name:'War Cannonier (พลปืนคลั่ง)', color:'#f97316', cat:'Berserker+Sniper',
    ult:{ id:'ult_wc', name:'💥 Overdrive Barrage', cost:38, desc:()=>`จ่าย HP 20% ยิง 4 นัดเจาะเกราะ (HP น้อย+CRIT DMG)`,
      execute:(h,e)=>{ payHpCost(h,20,'Overdrive'); const lostPct=(1-h.hp/h.maxHp)*100; const critBonus=Math.round(lostPct*0.8); const pwr=h.atk*0.8; dealDamage(h,e,pwr,'def',{skillName:'Overdrive Barrage',color:'#f97316',pierce:0.5,hits:4,noMiss:true,critDmgBonus:critBonus}); finishHeroAction(); }
    }
  },
  'berserker+assassin': { id:'berserker+assassin', name:'Bloodreaper (ยมทูตกระหายเลือด)', color:'#be123c', cat:'Berserker+Assassin',
    ult:{ id:'ult_br', name:'🗡️ Frenzy Execution', cost:36, desc:()=>`ฟันตาม Stack เลือดไหล + ดูดเลือด 50%`,
      execute:(h,e)=>{ const bleedStacks=e.status.bleed||0; const hits=Math.min(5,2+bleedStacks); const pwr=h.atk*1.0; const r=dealDamage(h,e,pwr,'def',{skillName:'Frenzy Execution',color:'#be123c',pierce:0.4,hits,lifestealBonus:50,forceCrit:bleedStacks>=3}); if(!r.missed){ applyStatusToEnemy(h,e,'bleed',75,2); } finishHeroAction(); }
    }
  },
  'berserker+mage': { id:'berserker+mage', name:'Hellfire Ravager (นักรบเพลิงนรก)', color:'#dc2626', cat:'Berserker+Mage',
    ult:{ id:'ult_hf', name:'🔥 Hellfire Reckoning', cost:42, desc:()=>`จ่าย HP 15%+MP 40% ระเบิด (ATK+MATK) + เผาไหม้`,
      execute:(h,e)=>{ payHpCost(h,15,'Hellfire'); h.mp=Math.max(0,h.mp-Math.round(h.maxMp*0.4)); const pwr=(h.atk+h.matk)*2.8; const r=dealDamage(h,e,pwr,'hybrid',{skillName:'Hellfire Reckoning',color:'#dc2626',pierce:0.5}); if(!r.missed){ applyStatusToEnemy(h,e,'burn',80,4); } finishHeroAction(); }
    }
  },
  'berserker+necromancer': { id:'berserker+necromancer', name:'Blood Lord (จ้าวโลหิต)', color:'#991b1b', cat:'Berserker+Necro',
    ult:{ id:'ult_bl', name:'🩸 Blood Sacrifice', cost:40, desc:()=>`ดูดเลือดศัตรู+โครงกระดูก รวมดาเมจ + อมตะ 1 เทิร์น`,
      execute:(h,e)=>{ const sk=h.status.skeleton||0; const pwr=(h.atk+h.matk)*1.5*(1+sk); if(sk>0) h.status.skeleton=Math.max(0,h.status.skeleton-1); const r=dealDamage(h,e,pwr,'hybrid',{skillName:'Blood Sacrifice',color:'#991b1b',pierce:0.4,lifestealBonus:60}); applySelfBuff(h,'immortal',1); finishHeroAction(); }
    }
  },
  'berserker+cleric': { id:'berserker+cleric', name:'Blood Martyr (ผู้พลีชีพคลั่ง)', color:'#f43f5e', cat:'Berserker+Cleric',
    ult:{ id:'ult_bm', name:'✝️ Sacred Martyrdom', cost:38, desc:()=>`ฟาดแรงตาม HP ที่หาย แล้วฮีล 50% ของดาเมจ`,
      execute:(h,e)=>{ const lostPct=(1-h.hp/h.maxHp); const pwr=h.atk*2.0*(1+lostPct*2); const r=dealDamage(h,e,pwr,'def',{skillName:'Sacred Martyrdom',color:'#f43f5e',pierce:0.4}); if(!r.missed){ healHero(h,Math.round(r.dmg*0.5),'Martyrdom'); } finishHeroAction(); }
    }
  },
  'berserker+bard': { id:'berserker+bard', name:'War Skald (กวีกลองศึก)', color:'#db2777', cat:'Berserker+Bard',
    ult:{ id:'ult_ws', name:'🥁 Drum of Fury', cost:40, desc:()=>`+50% ATK/SPD + เบิ้ล 2 ครั้ง 2 เทิร์น`,
      execute:(h,e)=>{ applySelfBuff(h,'buff_atk',2); applySelfBuff(h,'buff_spd',2); applySelfBuff(h,'double_turn',2); const pwr=h.atk*1.5; dealDamage(h,e,pwr,'def',{skillName:'Drum of Fury',color:'#db2777',pierce:0.3}); finishHeroAction(); }
    }
  },
  'berserker+alchemist': { id:'berserker+alchemist', name:'Mutant Fighter (อสูรกลายพันธุ์)', color:'#84cc16', cat:'Berserker+Alchemist',
    ult:{ id:'ult_mf', name:'💉 Berserk Serum', cost:30, desc:()=>`ฉีดยา +80% ATK/CRIT DMG 3 เทิร์น (ติดพิษเบา)`,
      execute:(h,e)=>{ applySelfBuff(h,'buff_atk',3); h.status.berserk_atk=80; h.status.berserk_turns=3; h.status.poison=2; spawnParticles(125,160,'#84cc16',18); spawnFloat(120,80,'Berserk Serum!','#84cc16'); const pwr=h.atk*1.2; dealDamage(h,e,pwr,'def',{skillName:'Berserk Serum',color:'#84cc16'}); finishHeroAction(); }
    }
  },
  'berserker+merchant': { id:'berserker+merchant', name:'Bounty Hunter (นักล่าค่าหัวคลั่ง)', color:'#ca8a04', cat:'Berserker+Merchant',
    ult:{ id:'ult_bh', name:'🎯 Blood Money', cost:35, desc:()=>`ฟาดตาม % HP ที่หาย + ได้ Gold ตามดาเมจ`,
      execute:(h,e)=>{ const lostPct=(1-h.hp/h.maxHp); const pwr=h.atk*2.5*(1+lostPct*1.5); const r=dealDamage(h,e,pwr,'def',{skillName:'Blood Money',color:'#ca8a04',pierce:0.4}); if(!r.missed){ const gold=Math.round(r.dmg*0.5); h.gold=(h.gold||0)+gold; spawnFloat(125,90,`+${gold}G`,'#fbbf24'); addLog(`💰 ได้ Gold ${gold}`,'log-crit'); } finishHeroAction(); }
    }
  },
  'sniper+assassin': { id:'sniper+assassin', name:'Ghost Operative (สายลับล่องหน)', color:'#f59e0b', cat:'Sniper+Assassin',
    ult:{ id:'ult_go', name:'👻 Phantom Snipe', cost:38, desc:()=>`เปิดยิงเจาะ 100% การันตีคริต + ถ้าเลือดไหล x1.5`,
      execute:(h,e)=>{ let mult=2.8; if(e.status.bleed) mult*=1.5; const pwr=(h.spd*2+h.atk)*mult*0.5+h.atk*1.5; dealDamage(h,e,pwr,'def',{skillName:'Phantom Snipe',color:'#f59e0b',pierce:1.0,forceCrit:true,noMiss:true}); finishHeroAction(); }
    }
  },
  'sniper+mage': { id:'sniper+mage', name:'Arcane Gunslinger (มือปืนอาคม)', color:'#06b6d4', cat:'Sniper+Mage',
    ult:{ id:'ult_ag', name:'⚡ Elemental Overload', cost:42, desc:()=>`ยิง 3 นัดธาตุ (ATK+MATK) + แปะ 3 ดีบัฟ`,
      execute:(h,e)=>{ const pwr=(h.atk+h.matk)*1.0; const r=dealDamage(h,e,pwr,'hybrid',{skillName:'Elemental Overload',color:'#06b6d4',pierce:0.5,hits:3,noMiss:true}); if(!r.missed){ applyStatusToEnemy(h,e,'burn',70,3); applyStatusToEnemy(h,e,'poison',70,3); applyStatusToEnemy(h,e,'defdown',70,2); } finishHeroAction(); }
    }
  },
  'sniper+necromancer': { id:'sniper+necromancer', name:'Soul Marksman (พลแม่นปืนวิญญาณ)', color:'#65a30d', cat:'Sniper+Necro',
    ult:{ id:'ult_sm', name:'💀 Cursed Bullet', cost:40, desc:()=>`ยิงลดสเตตัส 30% + โครงกระดูกตีทันที`,
      execute:(h,e)=>{ applyStatusToEnemy(h,e,'atk_down',90,3); applyStatusToEnemy(h,e,'defdown',90,3); const pwr=h.atk*2.5; const r=dealDamage(h,e,pwr,'def',{skillName:'Cursed Bullet',color:'#65a30d',pierce:0.6,noMiss:true}); if(!r.missed){ skeletonAttack(h,e); } finishHeroAction(); }
    }
  },
  'sniper+cleric': { id:'sniper+cleric', name:'Exorcist (มือปราบมาร)', color:'#facc15', cat:'Sniper+Cleric',
    ult:{ id:'ult_ex', name:'☀️ Judgment Shot', cost:42, desc:()=>`ยิงแสงเจาะเกราะ +50% ใส่บอส + ฮีล 25%`,
      execute:(h,e)=>{ let mult=3.0; if(e.isBoss) mult*=1.5; const pwr=h.atk*mult+h.matk*1.0; dealDamage(h,e,pwr,'def',{skillName:'Judgment Shot',color:'#facc15',pierce:0.7,forceCrit:true,noMiss:true}); healHero(h,Math.round(h.maxHp*0.25),'Judgment'); finishHeroAction(); }
    }
  },
  'sniper+bard': { id:'sniper+bard', name:'Trickshot Virtuoso (มือปืนท่วงทำนอง)', color:'#f472b6', cat:'Sniper+Bard',
    ult:{ id:'ult_tv', name:'🎵 Ricochet Symphony', cost:38, desc:()=>`ยิงชิ่ง 4 นัด ลด SPD 50% + เร่งเทิร์นถัดไป`,
      execute:(h,e)=>{ const pwr=h.atk*0.9; const r=dealDamage(h,e,pwr,'def',{skillName:'Ricochet Symphony',color:'#f472b6',pierce:0.5,hits:4,noMiss:true}); if(!r.missed){ applyStatusToEnemy(h,e,'slow',90,3); h.ct=80; spawnFloat(120,90,'เร่งเทิร์น!','#f472b6'); } finishHeroAction(); }
    }
  },
  'sniper+alchemist': { id:'sniper+alchemist', name:'Venom Sniper (สไนเปอร์กระสุนพิษ)', color:'#10b981', cat:'Sniper+Alchemist',
    ult:{ id:'ult_vs', name:'☠️ Toxin Detonation', cost:40, desc:()=>`ยิงชนวน ระเบิดพิษ+เผาไหม้ ในเทิร์นเดียว`,
      execute:(h,e)=>{ const dotDmg=(e.status.poison?Math.round(e.maxHp*0.06*(e.status.poison)):0)+(e.status.burn?Math.round(e.maxHp*0.07*(e.status.burn)):0); if(dotDmg>0){ e.hp=Math.max(0,e.hp-dotDmg); spawnFloat(355,100,`ระเบิด! -${dotDmg}`,'#10b981'); delete e.status.poison; delete e.status.burn; } const pwr=h.atk*2.5; const r=dealDamage(h,e,pwr,'def',{skillName:'Toxin Detonation',color:'#10b981',pierce:0.6,noMiss:true}); if(!r.missed){ applyStatusToEnemy(h,e,'poison',80,3); applyStatusToEnemy(h,e,'burn',80,3); } finishHeroAction(); }
    }
  },
  'sniper+merchant': { id:'sniper+merchant', name:'Treasure Gunner (มือปืนล่าสมบัติ)', color:'#eab308', cat:'Sniper+Merchant',
    ult:{ id:'ult_tg', name:'💎 Golden Bullet', cost:30, desc:()=>`จ่าย Gold ยิงทอง เจาะ 100% การันตีคริต + ขโมย Gold`,
      execute:(h,e)=>{ const goldCost=40+state.floor*4; if((h.gold||0)>=goldCost){ h.gold-=goldCost; const pwr=h.atk*3.0+goldCost*2; const r=dealDamage(h,e,pwr,'def',{skillName:'Golden Bullet',color:'#eab308',pierce:1.0,forceCrit:true,noMiss:true}); if(!r.missed){ const gold=Math.round(r.dmg*0.4); h.gold=(h.gold||0)+gold; spawnFloat(125,90,`+${gold}G`,'#fbbf24'); } } else { addLog('Gold ไม่พอ!','log-sys'); const pwr=h.atk*1.5; dealDamage(h,e,pwr,'def',{skillName:'Golden Bullet (อ่อน)',color:'#eab308',noMiss:true}); } finishHeroAction(); }
    }
  },
  'assassin+mage': { id:'assassin+mage', name:'Spellstalker (เพชฌฆาตเวทย์)', color:'#8b5cf6', cat:'Assassin+Mage',
    ult:{ id:'ult_ss', name:'🔮 Blink Mark', cost:38, desc:()=>`วาร์ป (SPD+MATK) + ตราเวทระเบิดเทิร์นถัดไป`,
      execute:(h,e)=>{ const pwr=(h.spd*2+h.matk)*1.5; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Blink Mark',color:'#8b5cf6',pierce:0.6,noMiss:true}); if(!r.missed){ e.status.rune_mark=2; spawnFloat(355,90,'ตราเวท!','#8b5cf6'); } finishHeroAction(); }
    }
  },
  'assassin+necromancer': { id:'assassin+necromancer', name:'Wraithblade (ภูตสังหาร)', color:'#4d7c0f', cat:'Assassin+Necro',
    ult:{ id:'ult_wb', name:'💀 Soul Harvest', cost:38, desc:()=>`ฟันทะลุ แรงตามดีบัฟ ฆ่าได้เสกโครงกระดูก 2 ตัว`,
      execute:(h,e)=>{ const debuffs=['poison','burn','bleed','defdown','atk_down','confuse','slow'].filter(k=>e.status[k]).length; const pwr=h.atk*(2.0+debuffs*0.4); const r=dealDamage(h,e,pwr,'def',{skillName:'Soul Harvest',color:'#4d7c0f',pierce:0.8,noMiss:true}); if(!r.missed&&e.hp<=0){ summonSkeleton(h,2); } finishHeroAction(); }
    }
  },
  'assassin+cleric': { id:'assassin+cleric', name:'Inquisitor (นักบวชเงา)', color:'#d97706', cat:'Assassin+Cleric',
    ult:{ id:'ult_inq', name:'⚔️ Purging Blade', cost:40, desc:()=>`ฟัน 3 ครั้ง + EffRES/หลบ 40% 2 เทิร์น`,
      execute:(h,e)=>{ const pwr=h.atk*1.0; dealDamage(h,e,pwr,'def',{skillName:'Purging Blade',color:'#d97706',pierce:0.5,hits:3,noMiss:true}); applySelfBuff(h,'buff_def',2); applySelfBuff(h,'evade_next',2); finishHeroAction(); }
    }
  },
  'assassin+bard': { id:'assassin+bard', name:'Blade Dancer (นักเต้นระบำดาบ)', color:'#ec4899', cat:'Assassin+Bard',
    ult:{ id:'ult_bd', name:'💃 Fatal Waltz', cost:38, desc:()=>`ฟันตามความต่าง SPD (สูงสุด 5 ฮิต)`,
      execute:(h,e)=>{ const diff=Math.max(0,h.spd-e.spd); const hits=Math.min(5,2+Math.floor(diff/10)); const pwr=h.atk*0.9; dealDamage(h,e,pwr,'def',{skillName:`Fatal Waltz (${hits}ฮิต)`,color:'#ec4899',pierce:0.4,hits,noMiss:true}); finishHeroAction(); }
    }
  },
  'assassin+alchemist': { id:'assassin+alchemist', name:'Plague Ninja (นินจาหมอกพิษ)', color:'#22c55e', cat:'Assassin+Alchemist',
    ult:{ id:'ult_pn', name:'🌫️ Venom Mist', cost:36, desc:()=>`หายตัว 1 เทิร์น + พิษ+เลือดไหล 3 ชั้น`,
      execute:(h,e)=>{ applySelfBuff(h,'evade_next',1); applyStatusToEnemy(h,e,'poison',90,3); applyStatusToEnemy(h,e,'bleed',90,3); spawnParticles(355,160,'#22c55e',20); const pwr=h.atk*1.2; dealDamage(h,e,pwr,'def',{skillName:'Venom Mist',color:'#22c55e',noMiss:true}); finishHeroAction(); }
    }
  },
  'assassin+merchant': { id:'assassin+merchant', name:'Phantom Thief (จอมโจรเงา)', color:'#fbbf24', cat:'Assassin+Merchant',
    ult:{ id:'ult_pt', name:'💰 Grand Heist', cost:30, desc:()=>`คริตโบนัส LUK + ขโมย Gold`,
      execute:(h,e)=>{ const pwr=h.atk*1.5+h.luk*3; const r=dealDamage(h,e,pwr,'def',{skillName:'Grand Heist',color:'#fbbf24',pierce:0.5,forceCrit:true,noMiss:true}); if(!r.missed){ const gold=30+state.floor*6; h.gold=(h.gold||0)+gold; spawnFloat(125,90,`+${gold}G`,'#fbbf24'); addLog(`💰 Grand Heist! +${gold}G`,'log-crit'); } finishHeroAction(); }
    }
  },
  'mage+necromancer': { id:'mage+necromancer', name:'Void Warlock (จอมเวทแห่งความว่างเปล่า)', color:'#6d28d9', cat:'Mage+Necro',
    ult:{ id:'ult_vw', name:'🌌 Abyssal Singularity', cost:50, desc:()=>`เวทมืด ลด ATK/MATK/DEF ถาวร + ดูด MP 30%`,
      execute:(h,e)=>{ e.status.atk_down=Math.max(e.status.atk_down||0,99); e.status.defdown=Math.max(e.status.defdown||0,99); const pwr=h.matk*3.5; dealDamage(h,e,pwr,'mdef',{skillName:'Abyssal Singularity',color:'#6d28d9',pierce:0.6}); h.mp=Math.min(h.maxMp,h.mp+Math.round(h.maxMp*0.3)); spawnFloat(125,100,'+30% MP','#3da9fc'); finishHeroAction(); }
    }
  },
  'mage+cleric': { id:'mage+cleric', name:'Sage (มหาปราชญ์)', color:'#facc15', cat:'Mage+Cleric',
    ult:{ id:'ult_sg', name:'☀️ Celestial Harmony', cost:48, desc:()=>`เวทแสง รุนแรง + ฟื้น HP/MP 35%`,
      execute:(h,e)=>{ const pwr=h.matk*3.2; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Celestial Harmony',color:'#facc15',pierce:0.6}); healHero(h,Math.round(h.maxHp*0.35),'Celestial'); h.mp=Math.min(h.maxMp,h.mp+Math.round(h.maxMp*0.35)); spawnFloat(125,100,'+35% MP','#3da9fc'); finishHeroAction(); }
    }
  },
  'mage+bard': { id:'mage+bard', name:'Spellweaver (นักถักทอเวทมนตร์)', color:'#ec4899', cat:'Mage+Bard',
    ult:{ id:'ult_sw', name:'🎵 Arcane Crescendo', cost:35, desc:()=>`ลด MP ทุกสกิล 50% 3 เทิร์น + ร่ายซ้ำฟรี`,
      execute:(h,e)=>{ h.status.mp_reduce=3; const pwr=h.matk*2.5; dealDamage(h,e,pwr,'mdef',{skillName:'Arcane Crescendo',color:'#ec4899',pierce:0.5}); spawnFloat(120,90,'MP -50% 3 เทิร์น','#ec4899'); finishHeroAction(); }
    }
  },
  'mage+alchemist': { id:'mage+alchemist', name:'Elemental Chemist (นักแปรธาตุธาตุ)', color:'#10b981', cat:'Mage+Alchemist',
    ult:{ id:'ult_ec', name:'☄️ Catalyst Nova', cost:46, desc:()=>`ปาระเบิด 3 ลูก + เผา+พิษ + ลด MDEF`,
      execute:(h,e)=>{ const pwr=h.matk*1.2; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Catalyst Nova',color:'#10b981',pierce:0.5,hits:3}); if(!r.missed){ applyStatusToEnemy(h,e,'burn',80,3); applyStatusToEnemy(h,e,'poison',80,3); e.status.mdef_down=3; } finishHeroAction(); }
    }
  },
  'mage+merchant': { id:'mage+merchant', name:'Mana Tycoon (จอมเวทมหาเศรษฐี)', color:'#eab308', cat:'Mage+Merchant',
    ult:{ id:'ult_mt', name:'💵 Pay-to-Cast', cost:0, desc:()=>`แปลง Gold เป็นเวท ไม่เสีย MP`,
      execute:(h,e)=>{ const goldCost=Math.min(h.gold||0,100+state.floor*8); const goldSpent=goldCost; if(goldSpent>0){ h.gold-=goldSpent; const pwr=h.matk*1.5+goldSpent*3; dealDamage(h,e,pwr,'mdef',{skillName:`Pay-to-Cast (-${goldSpent}G)`,color:'#eab308',pierce:0.6}); } else { const pwr=h.matk*1.0; dealDamage(h,e,pwr,'mdef',{skillName:'Pay-to-Cast (ไม่มี Gold)',color:'#eab308'}); } finishHeroAction(); }
    }
  },
  'necromancer+cleric': { id:'necromancer+cleric', name:'Twilight Priest (นักบวชสนธยา)', color:'#a3e635', cat:'Necro+Cleric',
    ult:{ id:'ult_tp', name:'🌗 Cycle of Life & Death', cost:42, desc:()=>`ดาเมจมืด เปลี่ยนเป็นฮีลให้ตัว+โครงกระดูก`,
      execute:(h,e)=>{ const pwr=h.matk*2.8; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Cycle of Life',color:'#a3e635',pierce:0.5}); if(!r.missed){ healHero(h,Math.round(r.dmg*0.8),'Cycle'); if(h.status.skeleton){ h.hp=Math.min(h.maxHp,h.hp+h.status.skeleton*20); spawnFloat(120,110,'โครงกระดูกฮีล','#a3e635'); } } finishHeroAction(); }
    }
  },
  'necromancer+bard': { id:'necromancer+bard', name:'Dirge Maestro (กวีเพลงศพ)', color:'#f472b6', cat:'Necro+Bard',
    ult:{ id:'ult_dm', name:'🎵 Danse Macabre', cost:44, desc:()=>`ลดสเตตัสศัตรู 25% + โครงกระดูกเบิ้ล 2 รอบ`,
      execute:(h,e)=>{ applyStatusToEnemy(h,e,'atk_down',85,3); applyStatusToEnemy(h,e,'defdown',85,3); h.status.sk_double=2; const pwr=h.matk*1.5; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Danse Macabre',color:'#f472b6'}); if(!r.missed){ skeletonAttack(h,e); skeletonAttack(h,e); } finishHeroAction(); }
    }
  },
  'necromancer+alchemist': { id:'necromancer+alchemist', name:'Plague Doctor (หมอโรคระบาด)', color:'#16a34a', cat:'Necro+Alchemist',
    ult:{ id:'ult_pd', name:'☣️ Blight Epidemic', cost:40, desc:()=>`แพร่โรค แรงตามดีบัฟ + โครงกระดูกตีพิษ`,
      execute:(h,e)=>{ const debuffs=['poison','burn','bleed','defdown','atk_down'].filter(k=>e.status[k]).length; const pwr=h.matk*(2.0+debuffs*0.5); const r=dealDamage(h,e,pwr,'mdef',{skillName:'Blight Epidemic',color:'#16a34a',pierce:0.4}); if(!r.missed){ applyStatusToEnemy(h,e,'poison',85,4); applyStatusToEnemy(h,e,'defdown',85,3); if(h.status.skeleton){ applyStatusToEnemy(h,e,'poison',60,2); } } finishHeroAction(); }
    }
  },
  'necromancer+merchant': { id:'necromancer+merchant', name:'Soul Broker (นายหน้าวิญญาณ)', color:'#ca8a04', cat:'Necro+Merchant',
    ult:{ id:'ult_sb', name:'🤝 Soul Contract', cost:30, desc:()=>`จ่าย Gold อัญเชิญราชาโครงกระดูก (3x สเตตัส)`,
      execute:(h,e)=>{ const goldCost=80+state.floor*5; if((h.gold||0)>=goldCost){ h.gold-=goldCost; summonSkeleton(h,3); h.status.sk_king=3; const pwr=h.matk*2.0+h.status.skeleton*15; dealDamage(h,e,pwr,'mdef',{skillName:`Soul Contract (-${goldCost}G)`,color:'#ca8a04',pierce:0.4}); } else { summonSkeleton(h,1); dealDamage(h,e,h.matk*1.2,'mdef',{skillName:'Soul Contract (อ่อน)',color:'#ca8a04'}); } finishHeroAction(); }
    }
  },
  'cleric+bard': { id:'cleric+bard', name:'Choir Seraph (ทูตสวรรค์ขับขาน)', color:'#fde047', cat:'Cleric+Bard',
    ult:{ id:'ult_cs', name:'🎼 Hymn of Eternity', cost:48, desc:()=>`ฮีล+ล้างดีบัฟทุกเทิร์น+SPD/EffRES 50% 3 เทิร์น`,
      execute:(h,e)=>{ applySelfBuff(h,'heal_regen',3); applySelfBuff(h,'debuff_immune',3); applySelfBuff(h,'buff_spd',3); spawnParticles(125,160,'#fde047',22); finishHeroAction(); }
    }
  },
  'cleric+alchemist': { id:'cleric+alchemist', name:'Holy Apothecary (เภสัชกรศักดิ์สิทธิ์)', color:'#84cc16', cat:'Cleric+Alchemist',
    ult:{ id:'ult_ha', name:'💊 Panacea Elixir', cost:46, desc:()=>`ต้านดีบัฟ 100% 3 เทิร์น + ฮีล 50% + ดาเมจแสง+ลด DEF`,
      execute:(h,e)=>{ applySelfBuff(h,'debuff_immune',3); healHero(h,Math.round(h.maxHp*0.5),'Panacea'); const pwr=h.matk*2.2; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Panacea Elixir',color:'#84cc16',pierce:0.4}); if(!r.missed){ applyStatusToEnemy(h,e,'defdown',75,3); } finishHeroAction(); }
    }
  },
  'cleric+merchant': { id:'cleric+merchant', name:'Prosperity Priest (นักบวชแห่งความมั่งคั่ง)', color:'#eab308', cat:'Cleric+Merchant',
    ult:{ id:'ult_pp', name:'💰 Divine Tithe', cost:35, desc:()=>`ฮีลตาม Gold (ไม่เสีย Gold) + เกินเป็น Shield`,
      execute:(h,e)=>{ const gold=h.gold||0; const healAmt=Math.round(gold*0.8+h.maxHp*0.1); const before=h.hp; h.hp=Math.min(h.maxHp,h.hp+healAmt); const real=h.hp-before; if(real<healAmt){ const overflow=healAmt-real; h.status.shield=(h.status.shield||0)+Math.max(0,Math.round(overflow)); spawnFloat(120,90,'โล่ส่วนเกิน','#eab308'); } spawnFloat(125,110,`+${real} Tithe`,'#52b788'); spawnParticles(125,160,'#eab308',18); finishHeroAction(); }
    }
  },
  'bard+alchemist': { id:'bard+alchemist', name:'Potion Mixologist (นักชงยาร่ายรำ)', color:'#22c55e', cat:'Bard+Alchemist',
    ult:{ id:'ult_pm', name:'🍹 Happy Hour', cost:38, desc:()=>`สุ่มโยน 3 ชิ้น + เทิร์นเสริม`,
      execute:(h,e)=>{ for(let i=0;i<3;i++){ const roll=Math.random(); if(roll<0.4){ healHero(h,Math.round(h.maxHp*0.15),'Happy Hour'); } else if(roll<0.7){ const pwr=h.matk*1.5; dealDamage(h,e,pwr,'mdef',{skillName:`Happy Hour Bomb ${i+1}`,color:'#22c55e',pierce:0.4}); } else { applyStatusToEnemy(h,e,['poison','burn','bleed'][i%3],70,3); } } h.ct=80; spawnFloat(120,90,'เทิร์นเสริม!','#fb7185'); finishHeroAction(); }
    }
  },
  'bard+merchant': { id:'bard+merchant', name:'Royal Idol (ศิลปินหลวง)', color:'#fbbf24', cat:'Bard+Merchant',
    ult:{ id:'ult_ri', name:'🎭 Encore!', cost:34, desc:()=>`ขโมย Gold + ลด DEF 30% + เล่นซ้ำ 1 เทิร์น`,
      execute:(h,e)=>{ const gold=50+state.floor*8; h.gold=(h.gold||0)+gold; spawnFloat(125,90,`+${gold}G`,'#fbbf24'); applyStatusToEnemy(h,e,'defdown',85,3); h.ct=100; spawnFloat(120,80,'Encore!','#fbbf24'); const pwr=h.matk*1.5; dealDamage(h,e,pwr,'mdef',{skillName:'Encore!',color:'#fbbf24',pierce:0.4}); finishHeroAction(); }
    }
  },
  'alchemist+merchant': { id:'alchemist+merchant', name:'Midas Alchemist (นักแปรธาตุไมดาส)', color:'#eab308', cat:'Alchemist+Merchant',
    ult:{ id:'ult_ma', name:'💎 Transmute Gold', cost:40, desc:()=>`ระเบิดพิษ+ดีบัฟเป็นดาเมจ + แปลงเป็น Gold`,
      execute:(h,e)=>{ const debuffs=['poison','burn','bleed','defdown','atk_down'].filter(k=>e.status[k]).length; const pwr=h.matk*(2.0+debuffs*0.8); const r=dealDamage(h,e,pwr,'mdef',{skillName:'Transmute Gold',color:'#eab308',pierce:0.5}); if(!r.missed){ const gold=Math.round(r.dmg*0.6); h.gold=(h.gold||0)+gold; spawnFloat(125,90,`+${gold}G`,'#fbbf24'); addLog(`💎 Transmute! +${gold}G`,'log-crit'); ['poison','burn','bleed','defdown','atk_down'].forEach(k=>delete e.status[k]); } finishHeroAction(); }
    }
  },
  'knight+knight': { id:'knight+knight', name:'Aegis Sovereign', color:'#7dd3fc', cat:'Knight x2',
    ult:{ id:'ult_aegis', name:'🛡️ Absolute Bastion', cost:50, desc:()=>`โล่ 100% MaxHP + สะท้อน 100% 2 เทิร์น`,
      execute:(h,e)=>{ h.status.shield=(h.status.shield||0)+h.maxHp; applySelfBuff(h,'counter',2); h.status.counter_dmg=100; spawnParticles(125,160,'#7dd3fc',30); finishHeroAction(); }
    }
  },
  'berserker+berserker': { id:'berserker+berserker', name:'World Ender', color:'#dc2626', cat:'Berserker x2',
    ult:{ id:'ult_world', name:'🌋 Cataclysmic Rage', cost:50, desc:()=>`ลด HP เหลือ 1 เปลี่ยน HP ที่หายเป็นดาเมจ 500% + อมตะ`,
      execute:(h,e)=>{ const lost=h.hp-1; h.hp=1; const pwr=lost*5; applySelfBuff(h,'immortal',1); dealDamage(h,e,pwr,'def',{skillName:'Cataclysmic Rage',color:'#dc2626',pierce:0.7,forceCrit:true}); finishHeroAction(); }
    }
  },
  'sniper+sniper': { id:'sniper+sniper', name:'Deadeye Phantom', color:'#f59e0b', cat:'Sniper x2',
    ult:{ id:'ult_dead', name:'🎯 Zero Point Snipe', cost:45, desc:()=>`เจาะ 100% การันตีคริ + CRIT DMG +150%`,
      execute:(h,e)=>{ const pwr=h.atk*3.0; dealDamage(h,e,pwr,'def',{skillName:'Zero Point Snipe',color:'#f59e0b',pierce:1.0,forceCrit:true,noMiss:true,critDmgBonus:150}); finishHeroAction(); }
    }
  },
  'assassin+assassin': { id:'assassin+assassin', name:'Shadow Monarch', color:'#a855f7', cat:'Assassin x2',
    ult:{ id:'ult_monarch', name:'👤 Phantom Blitz', cost:45, desc:()=>`ฟัน 5 ฮิต + เลือดไหล 5 ชั้น + หลบ 100% 1 เทิร์น`,
      execute:(h,e)=>{ const pwr=h.atk*0.9; const r=dealDamage(h,e,pwr,'def',{skillName:'Phantom Blitz',color:'#a855f7',pierce:0.6,hits:5,noMiss:true}); if(!r.missed){ for(let i=0;i<5;i++) applyStatusToEnemy(h,e,'bleed',50,1); } applySelfBuff(h,'evade_next',1); finishHeroAction(); }
    }
  },
  'mage+mage': { id:'mage+mage', name:'Archmage', color:'#38bdf8', cat:'Mage x2',
    ult:{ id:'ult_arch', name:'⚡ Singularity', cost:55, desc:()=>`เผา MP ทั้งหมด ยิงเวทตามสัดส่วน MP`,
      execute:(h,e)=>{ const mpUsed=h.mp; h.mp=0; const pwr=h.matk*2.0+mpUsed*5; dealDamage(h,e,pwr,'mdef',{skillName:`Singularity (-${mpUsed}MP)`,color:'#38bdf8',pierce:0.7,forceCrit:true}); finishHeroAction(); }
    }
  },
  'necromancer+necromancer': { id:'necromancer+necromancer', name:'Lich Lord', color:'#84cc16', cat:'Necro x2',
    ult:{ id:'ult_lich', name:'👑 Army of the Damned', cost:48, desc:()=>`ปลุกโครงกระดูกเต็มจำนวน + ตีแรง 200% + ดูดเลือด`,
      execute:(h,e)=>{ summonSkeleton(h,3); h.status.sk_king=3; const pwr=h.matk*1.5; const r=dealDamage(h,e,pwr,'mdef',{skillName:'Army of the Damned',color:'#84cc16',pierce:0.4,lifestealBonus:40}); if(!r.missed){ skeletonAttack(h,e); skeletonAttack(h,e); } finishHeroAction(); }
    }
  },
  'cleric+cleric': { id:'cleric+cleric', name:'Saint', color:'#fde047', cat:'Cleric x2',
    ult:{ id:'ult_saint', name:'🌟 Miracle of Light', cost:55, desc:()=>`ฮีลเต็ม 100% + ล้างดีบัฟ + อมตะจากสถานะ 3 เทิร์น`,
      execute:(h,e)=>{ h.hp=h.maxHp; ['poison','burn','bleed','defdown','atk_down','stun','confuse','slow'].forEach(k=>delete h.status[k]); applySelfBuff(h,'debuff_immune',3); applySelfBuff(h,'immortal',3); spawnParticles(125,160,'#fde047',30); spawnFloat(120,90,'MIRACLE!','#fde047'); finishHeroAction(); }
    }
  },
  'bard+bard': { id:'bard+bard', name:'Grand Maestro', color:'#f472b6', cat:'Bard x2',
    ult:{ id:'ult_gm', name:'🎼 Symphony of Time', cost:48, desc:()=>`บัฟทุกสเตตัส +50% + เล่น 2 เทิร์น`,
      execute:(h,e)=>{ applySelfBuff(h,'buff_atk',3); applySelfBuff(h,'buff_matk',3); applySelfBuff(h,'buff_def',3); applySelfBuff(h,'buff_spd',3); applySelfBuff(h,'buff_crit',3); applySelfBuff(h,'double_turn',1); spawnParticles(125,160,'#f472b6',30); finishHeroAction(); }
    }
  },
  'alchemist+alchemist': { id:'alchemist+alchemist', name:'Philosopher', color:'#10b981', cat:'Alchemist x2',
    ult:{ id:'ult_phil', name:'⚗️ Magnum Opus', cost:45, desc:()=>`ระเบิด/ยาตำนาน 3 ชิ้น + DoT x3`,
      execute:(h,e)=>{ h.status.dot_boost=3; for(let i=0;i<3;i++){ const roll=Math.random(); if(roll<0.5){ const pwr=h.matk*2.0; dealDamage(h,e,pwr,'mdef',{skillName:`Magnum Opus Bomb ${i+1}`,color:'#10b981',pierce:0.5}); } else { healHero(h,Math.round(h.maxHp*0.2),'Magnum Opus'); } } if(e.status.poison||e.status.burn||e.status.bleed){ const dotDmg=Math.round(e.maxHp*0.15); e.hp=Math.max(0,e.hp-dotDmg); spawnFloat(355,100,`DoT x3 -${dotDmg}`,'#10b981'); } finishHeroAction(); }
    }
  },
  'merchant+merchant': { id:'merchant+merchant', name:'Golden Emperor', color:'#fbbf24', cat:'Merchant x2',
    ult:{ id:'ult_ge', name:'👑 Hostile Takeover', cost:50, desc:()=>`ใช้ Gold โจมตีมหาศาล + ถ้าศัตรูไม่ใช่บอส HP<50% ซื้อตัว!`,
      execute:(h,e)=>{ const goldCost=Math.min(h.gold||0,200+state.floor*15); if(goldCost>0){ h.gold-=goldCost; const pwr=goldCost*4+h.luk*5; const r=dealDamage(h,e,pwr,'def',{skillName:`Hostile Takeover (-${goldCost}G)`,color:'#fbbf24',pierce:0.8,forceCrit:true}); if(!r.missed&&!e.isBoss&&e.hp/e.maxHp<0.5){ addLog(`👑 ซื้อตัวศัตรู! รับ Gold ${Math.round(e.maxHp)}`,'log-crit'); h.gold+=Math.round(e.maxHp); e.hp=0; spawnFloat(355,80,'SOLD!','#fbbf24'); } } else { dealDamage(h,e,h.atk*1.5,'def',{skillName:'Hostile Takeover (no gold)',color:'#fbbf24'}); } finishHeroAction(); }
    }
  }
};

function resolveFusionId(c1, c2) {
  if (c1 === c2) return c1 + '+' + c2;
  const opt1 = c1 + '+' + c2;
  const opt2 = c2 + '+' + c1;
  if (FUSION_DEFS[opt1]) return opt1;
  if (FUSION_DEFS[opt2]) return opt2;
  const pair = [c1, c2].sort();
  return pair[0] + '+' + pair[1];
}

function applyClassBonuses(h) {
  if (!h.classes) return;
  for (const cid of h.classes) {
    const def = CLASS_DEFS[cid];
    if (!def || !def.statBonus) continue;
    const b = def.statBonus;
    if (b.str) h.str += b.str;
    if (b.int) h.int += b.int;
    if (b.vit) h.vit += b.vit;
    if (b.agi) h.agi += b.agi;
    if (b.dex) h.dex += b.dex;
    if (b.luk) h.luk += b.luk;
    if (b.flatHp) h.flatHp += b.flatHp;
    if (b.flatMp) h.flatMp += b.flatMp;
    if (b.flatAtk) h.flatAtk += b.flatAtk;
    if (b.flatMatk) h.flatMatk += b.flatMatk;
    if (b.flatDef) h.flatDef += b.flatDef;
    if (b.flatMdef) h.flatMdef += b.flatMdef;
    if (b.flatSpd) h.flatSpd += b.flatSpd;
    if (b.flatCrit) h.flatCrit += b.flatCrit;
    if (b.flatCritDmg) h.flatCritDmg += b.flatCritDmg;
    if (b.flatHit) h.flatHit += b.flatHit;
    if (b.flatEva) h.flatEva += b.flatEva;
    if (b.flatEffHit) h.flatEffHit += b.flatEffHit;
    if (b.flatEffRes) h.flatEffRes += b.flatEffRes;
  }
}

function applyClassPassivesOnStart(h, e) {
  if (!h.classes || h.classes.length === 0) return;
  if (h.classes.includes('knight')) {
    const sh = Math.round(h.maxHp * 0.25);
    h.status.shield = (h.status.shield || 0) + sh;
    spawnFloat(120, 80, `ปราการเหล็ก +${sh}`, '#7dd3fc');
    addLog(`🛡️ Passive: ปราการเหล็ก — โล่ +${sh}`, 'log-sys');
  }
  if (h.classes.includes('necromancer')) {
    summonSkeleton(h, 1);
    addLog(`💀 Passive: ปลุกชีพ — เรียกโครงกระดูก 1 ตัว`, 'log-sys');
  }
  if (h.classes.includes('alchemist')) {
    const r = Math.random();
    if (r < 0.5) {
      healHero(h, Math.round(h.maxHp * 0.1), 'Potion Bag');
    } else {
      h.mp = Math.min(h.maxMp, h.mp + Math.round(h.maxMp * 0.2));
      spawnFloat(120, 90, '+MP (Potion Bag)', '#3da9fc');
    }
    addLog(`🧪 Passive: กระเป๋านักปรุงยา — ได้รับไอเทมฟรี`, 'log-sys');
  }
  if (h.classes.includes('bard')) {
    h.status.tempo = 999;
    if (e) { e.status.slow_aura = 1; }
    addLog(`🎵 Passive: ท่วงทำนองเร่งจังหวะ — +15% SPD, -10% SPD ศัตรู`, 'log-sys');
  }
  if (h.classes.includes('assassin')) {
    applySelfBuff(h, 'buff_crit', 1);
    applySelfBuff(h, 'buff_spd', 1);
    addLog(`👁️ Passive: จู่โจมเงา — +30% CRIT/SPD เทิร์นแรก`, 'log-sys');
  }
}

function getClassSkills() {
  const h = state.hero;
  if (!h.classes || h.classes.length === 0) return [];
  if (h.classes.length === 1) {
    const def = CLASS_DEFS[h.classes[0]];
    return def ? [...def.skills] : [];
  } else if (h.classes.length === 2) {
    const d1 = CLASS_DEFS[h.classes[0]];
    const d2 = CLASS_DEFS[h.classes[1]];
    if (!d1 || !d2) return [];
    return [d1.skills[0], d2.skills[0]];
  }
  return [];
}

function getUltimateSkill() {
  const h = state.hero;
  if (!h.classes || h.classes.length !== 2) return null;
  const fid = resolveFusionId(h.classes[0], h.classes[1]);
  const fdef = FUSION_DEFS[fid];
  return fdef ? fdef.ult : null;
}

function getClassLabel() {
  const h = state.hero;
  if (!h.classes || h.classes.length === 0) return null;
  if (h.classes.length === 1) {
    const def = CLASS_DEFS[h.classes[0]];
    return def ? { name: def.name, color: def.color, tier: 'อาชีพหลัก', passive: def.passive } : null;
  }
  const fid = resolveFusionId(h.classes[0], h.classes[1]);
  const fdef = FUSION_DEFS[fid];
  if (!fdef) return null;
  const isPure = h.classes[0] === h.classes[1];
  return {
    name: fdef.name, color: fdef.color,
    tier: isPure ? 'อาชีพบริสุทธิ์ (Pure)' : 'อาชีพผสม (Fusion)',
    passive: { name: 'Ultimate Unlocked', desc: fdef.ult.name + ' — ' + fdef.ult.desc() }
  };
}