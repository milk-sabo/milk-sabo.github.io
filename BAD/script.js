let soundEnabled = true;
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSfx(type) {
  if (!soundEnabled) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  if (type === 'hit') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.12);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.start(now); osc.stop(now + 0.14);
  } else if (type === 'crit') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.setValueAtTime(520, now + 0.05);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.22);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    osc.start(now); osc.stop(now + 0.24);
  } else if (type === 'magic') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.start(now); osc.stop(now + 0.21);
  } else if (type === 'heal') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(554, now + 0.08);
    osc.frequency.setValueAtTime(659, now + 0.16);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.start(now); osc.stop(now + 0.29);
  } else if (type === 'merge') {
    osc.type = 'square';
    [523, 659, 784, 1046].forEach((f, i) => osc.frequency.setValueAtTime(f, now + i * 0.07));
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.start(now); osc.stop(now + 0.39);
  } else if (type === 'miss') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(140, now + 0.12);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.start(now); osc.stop(now + 0.14);
  } else if (type === 'win') {
    osc.type = 'square';
    [392, 494, 587, 784].forEach((f, i) => osc.frequency.setValueAtTime(f, now + i * 0.09));
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now); osc.stop(now + 0.46);
  }
}

/* 2. PIXEL SPRITES */
const SPRITES = {
  hero: {
    pal: { 'K':'#14111c','S':'#ffccaa','H':'#94a3b8','h':'#cbd5e1','B':'#3b82f6','b':'#1d4ed8','R':'#ef4444','G':'#f59e0b','L':'#475569','W':'#ffffff' },
    grid: [
      "......KKKK......",".....KhhhHK.....","....KHHHHHHK....","....KHHKKHHK....",
      "....KSSSSSSK....","....KSKSSKSK....",".....KSSSSK.....","...KKBBBBBBKK...",
      "..KRRBBBBBBKHK..","..KRKBBBBBBKHK..","...KKBbGGbBKK...","....KbbbbbbK....",
      "....KLLKKLLK....","....KLL..LLK....","....KKK..KKK....","................"
    ]
  },
  slime: {
    pal: { 'K':'#0f291e','G':'#2cb67d','g':'#72efdd','W':'#ffffff' },
    grid: [
      "................","................","......KKKK......","....KKGGGGKK....",
      "...KGGgGGGGGK...","..KGGgGGGGGGGK..","..KGGGGGGGGGGK..",".KGGGGWKKGWGGGK.",
      ".KGGGGKKKKGGGGK.",".KGGGGGGGGGGGGK.",".KGGGGGGGGGGGGK.","..KKKKKKKKKKKK..",
      "................","................","................","................"
    ]
  },
  goblin: {
    pal: { 'K':'#111','G':'#65a30d','g':'#84cc16','R':'#dc2626','B':'#78350f','S':'#9ca3af' },
    grid: [
      "................","..KK........KK..","..KgK.KKKK.KgK..","...KKKGGGGKKK...",
      "...KGGGGGGGGK...","...KGRKGGKRGK...","....KGGGGGGK....","....KKBBBBKK....",
      "...KGBBBBBBGK...","..KGSKBBBBKGGK..","..KS.KBBBBK.....",".....KGGGGK.....",
      "....KGG..GGK....","....KKK..KKK....","................","................"
    ]
  },
  skeleton: {
    pal: { 'K':'#111','W':'#e2e8f0','w':'#94a3b8','R':'#ef4444' },
    grid: [
      ".....KKKKKK.....","....KWWWWWWK....","...KWWWWWWWWK...","...KWWKWWKWWK...",
      "...KWWRWWRWWK...","....KWWWWWWK....",".....KWKWKK.....","....KKWWWWKK....",
      "...KwwWWWWwwK...","..KWK.WWWW.KWK..","..KW..KwwK..WK..","......KWWK......",
      ".....KW..WK.....",".....KW..WK.....","....KKK..KKK....","................"
    ]
  },
  bat: {
    pal: { 'K':'#0d0b14','P':'#6d28d9','p':'#a78bfa','R':'#f43f5e','W':'#fff' },
    grid: [
      "................","................",".KK..........KK.","KppK..K..K..KppK",
      "KppPKKPPPPKKPppK","KPPPPPRPPPRPPPPK","KPPKPPPPPPPPKPPK",".KK.KPPWWPPK.KK.",
      "....KPPPPPPK....",".....KPPPPK.....","......K..K......","................",
      "................","................","................","................"
    ]
  },
  orc: {
    pal: { 'K':'#111','G':'#3f6212','g':'#65a30d','W':'#fef3c7','A':'#57534e','R':'#b91c1c' },
    grid: [
      "....KKKKKKKK....","...KGGGGGGGGK...","...KGRGGGGGRK...","..KGGGGGGGGGGK..",
      "..KGGWGGGGWGGK..","..KKGGGGGGGGKK..",".KAAAKKKKKKAAAK.",".KAAARRRRRRAAAK.",
      "KAAAGGGGGGGGAAAK","KAA..KGGGGK..AAK",".....KAAAAK.....","....KGG..GGK....",
      "....KGG..GGK....","...KAAK..KAAK...","................","................"
    ]
  },
  mage: {
    pal: { 'K':'#0f0a1e','P':'#7e22ce','p':'#c084fc','Y':'#facc15','B':'#312e81' },
    grid: [
      "......KKKK......",".....KPPPPK.....","....KPPPPPPK....","..KKPPPPPPPPKK..",
      ".KPPPPPPPPPPPPK.","...KKKYYYYKKK...","....KBBBBBBK....","...KPPPPPPPPK...",
      "..KppPPPPPPppK..","..KpKPPPPPPKpK..","....KPPPPPPK....","....KBBBBBBK....",
      "....KBBBBBBK....","....KKKKKKKK....","................","................"
    ]
  },
  golem: {
    pal: { 'K':'#1c1917','S':'#57534e','s':'#78716c','O':'#f97316','Y':'#fde047' },
    grid: [
      "....KKKKKKKK....","...KssssssssK...","..KsSSSSSSSSsK..","..KSSOOSSOOKSK..",
      "..KSSYYSSYYSSK..","..KSSSSSSSSSSK..",".KKSSOOOOOOSSKK.","KssSSSOOOOSSSsSK",
      "KSSSSKSSSSKSSSSK","KSSK.KSSSSK.KSSK","KKK..KSSSSK..KKK",".....KSSKSSK....",
      "....KSSK.KSSK...","....KKK...KKK...","................","................"
    ]
  },
  dknight: {
    pal: { 'K':'#09090b','D':'#27272a','d':'#52525b','R':'#e11d48','P':'#9333ea' },
    grid: [
      "..K..........K..","..KD..KKKK..DK..","...KKDDDDDDKK...","...KDDDDDDDDK...",
      "...KDDRKKRDDK...","....KDDDDDDK....","..KKPPPPPPPPKK..",".KddDDDDDDDDddK.",
      ".KdKDDDRRDDDkdK.","..K.KDDDDDDK.K..","....KddKKddK....","....KdK..KdK....",
      "....KdK..KdK....","....KKK..KKK....","................","................"
    ]
  },
  boss5: {
    pal: { 'K':'#111','G':'#365314','g':'#4d7c0f','Y':'#eab308','R':'#dc2626','W':'#fff','A':'#44403c' },
    grid: [
      "....KY.KK.YK....","....KYYYYYYK....","...KKGGGGGGKK...","..KGGGGGGGGGGK..",
      "..KGGRGGGGGRGK..","..KGGWGGGGWGGK..",".KKGGGGGGGGGGKK.","KYYAAARRRRAAAYYK",
      "KAAARGgGGgGRAAAK","KAAAKGGGGGGKAAAK","KAA.KAAAAAAK.AAK","....KGGKKGGK....",
      "...KGGK..KGGK...","...KAAK..KAAK...","...KKK....KKK...","................"
    ]
  },
  boss10: {
    pal: { 'K':'#090514','W':'#e2e8f0','C':'#06b6d4','P':'#6b21a8','p':'#a855f7','Y':'#facc15' },
    grid: [
      "...K.KKKKKK.K...","..KYKWWWWWWKYK..","...KKWWWWWWKK...","...KWWCKKCWWK...",
      "....KWWWWWWK....","..KKPPPPPPPPKK..",".KppPPPPPPPPppK.","KpCKPPPPPPPPKCpK",
      "Kpp.KPPPPPPK.ppK","....KppCCppK....","...KPPPPPPPPK...","...KPPPPPPPPK...",
      "..KppPPPPPPppK..","....KKKKKKKK....","................","................"
    ]
  },
  boss15: {
    pal: { 'K':'#140808','R':'#991b1b','r':'#ef4444','O':'#f97316','Y':'#fde047','D':'#1f2937' },
    grid: [
      ".KK..........KK.",".KrK..KKKK..KrK.","..KKKRRRRRRKKK..","...KRRRRRRRRK...",
      "...KRRYYRYYRK...","..KKRRRRRRRRKK..","KOOORRRRRRRROOOK","KOrKDDDDDDDDKrOK",
      "KO.KDDDOODDDK.OK","...KDDDDDDDDK...","...KRRKKKKRRK...","..KRRK....KRRK..",
      "..KDDK....KDDK..","..KKK......KKK..","................","................"
    ]
  },
  boss20: {
    pal: { 'K':'#050208','P':'#4c1d95','p':'#7c3aed','R':'#be123c','r':'#fb7185','Y':'#facc15','O':'#f97316','W':'#fff' },
    grid: [
      ".KK..........KK.","KYYK........KYYK",".KPK.KKKKKK.KPK.","..KKPPPPPPPPKK..",
      "KrrKPPPPPPPPKrrK","KrKPPYYPPYYPPKrK","KK.KPPPPPPPPK.KK",".KKRRRRRRRRRRKK.",
      "KppRRRRYYRRRRppK","KpKRRRROORRRRKpK","KK.KRRRRRRRRK.KK","...KPPKKKKPPK...",
      "..KPPK....KPPK..","..KRRK....KRRK..","..KKK......KKK..","................"
    ]
  }
};

const WEAPON_ICONS = {
  rusty: { pal: {'K':'#111','S':'#94a3b8','B':'#78350f'}, g: ["......K.",".....KSK","....KSK.","...KSK..","..KBK...",".KBK....","KK......","........"] },
  knight_sword: { pal: {'K':'#111','S':'#e2e8f0','G':'#facc15','B':'#1d4ed8'}, g: ["......KK",".....KSK","....KSK.","..GKSK..",".KGGK...",".KBK....","KK......","........"] },
  arcane_staff: { pal: {'K':'#111','C':'#38bdf8','P':'#a855f7','B':'#78350f'}, g: [".....KKK","....KCCK","....KPK.","...KBK..","..KBK...",".KBK....","KK......","........"] },
  shadow_dagger: { pal: {'K':'#111','P':'#c084fc','D':'#334155'}, g: ["........",".....KK.","....KPK.","...KPK..",".KKDK...",".KDK....","KK......","........"] },
  blood_axe: { pal: {'K':'#111','R':'#ef4444','S':'#cbd5e1','B':'#451a03'}, g: ["....KKKK","...KRRRK","...KSSKK","...KBK..","..KBK...",".KBK....","KK......","........"] },
  thunder_spear: { pal: {'K':'#111','Y':'#fde047','S':'#e2e8f0','B':'#854d0e'}, g: ["......KK",".....KYK","....KYK.","...KBK..","..KBK...",".KBK....","KK......","........"] },
  holy_mace: { pal: {'K':'#111','Y':'#facc15','W':'#ffffff','B':'#78350f'}, g: ["....KKKK","...KYWYK","...KYWYK","....KK..","..KBK...",".KBK....","KK......","........"] },
  demon_katana: { pal: {'K':'#111','R':'#f43f5e','D':'#1e1b4b','Y':'#fbbf24'}, g: ["......KK",".....KRK","....KRK.","...KRK..","..KYK...",".KDK....","KK......","........"] },
  astral_tome: { pal: {'K':'#111','P':'#9333ea','C':'#22d3ee','Y':'#fde047'}, g: [".KKKKKK.","KPYYYYPK","KPPCCPPK","KPCCCCPK","KPPCCPPK","KPPPPPPK",".KKKKKK.","........"] },
  excalibur: { pal: {'K':'#111','Y':'#fde047','W':'#ffffff','C':'#38bdf8'}, g: ["......KK",".....KWK","....KWK.",".YYKWK..",".KYCK...",".KYK....","KK......","........"] }
};

function drawPixelGrid(ctx, grid, pal, x, y, scale, flipX = false, tint = null) {
  const rows = grid.length, cols = grid[0].length;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c];
      if (ch === '.' || !pal[ch]) continue;
      ctx.fillStyle = tint || pal[ch];
      const drawC = flipX ? (cols - 1 - c) : c;
      ctx.fillRect(Math.floor(x + drawC * scale), Math.floor(y + r * scale), Math.ceil(scale), Math.ceil(scale));
    }
  }
}

/* 3. GAME DATA */
const CARD_DEFS = [
  { id:'warrior', name:'การ์ดนักรบคลั่ง', iconKey:'blood_axe', color:'#ef4444',
    desc:(t)=>`+${[4,11,28][t-1]} STR, +${[5,14,36][t-1]} ATK, +${[6,16,40][t-1]}% CRIT DMG`,
    apply:(h,t)=>{ h.str+=[4,11,28][t-1]; h.flatAtk+=[5,14,36][t-1]; h.flatCritDmg+=[6,16,40][t-1]; } },
  { id:'mage', name:'การ์ดจอมเวทเร้นลับ', iconKey:'arcane_staff', color:'#38bdf8',
    desc:(t)=>`+${[4,11,28][t-1]} INT, +${[6,16,42][t-1]} MATK, +${[6,15,35][t-1]}% Effect Hit`,
    apply:(h,t)=>{ h.int+=[4,11,28][t-1]; h.flatMatk+=[6,16,42][t-1]; h.flatEffHit+=[6,15,35][t-1]; } },
  { id:'guardian', name:'การ์ดโล่พิทักษ์', iconKey:'holy_mace', color:'#2cb67d',
    desc:(t)=>`+${[4,11,28][t-1]} VIT, +${[25,70,180][t-1]} HP, +${[4,11,28][t-1]} DEF/MDEF`,
    apply:(h,t)=>{ h.vit+=[4,11,28][t-1]; h.flatHp+=[25,70,180][t-1]; h.flatDef+=[4,11,28][t-1]; h.flatMdef+=[4,11,28][t-1]; } },
  { id:'wind', name:'การ์ดก้าวพริบตา', iconKey:'thunder_spear', color:'#facc15',
    desc:(t)=>`+${[4,11,28][t-1]} AGI, +${[4,11,28][t-1]} SPD, +${[4,10,22][t-1]}% หลบหลีก`,
    apply:(h,t)=>{ h.agi+=[4,11,28][t-1]; h.flatSpd+=[4,11,28][t-1]; h.flatEva+=[4,10,22][t-1]; } },
  { id:'sniper', name:'การ์ดดวงตาเหยี่ยว', iconKey:'shadow_dagger', color:'#a855f7',
    desc:(t)=>`+${[4,11,28][t-1]} DEX, +${[5,13,30][t-1]}% CRIT Rate, +${[6,15,35][t-1]}% Hit`,
    apply:(h,t)=>{ h.dex+=[4,11,28][t-1]; h.flatCrit+=[5,13,30][t-1]; h.flatHit+=[6,15,35][t-1]; } },
  { id:'fortune', name:'การ์ดเทพีแห่งโชค', iconKey:'astral_tome', color:'#f472b6',
    desc:(t)=>`+${[5,13,32][t-1]} LUK, +${[5,13,30][t-1]}% CRIT Rate, +${[6,16,36][t-1]}% Eff RES`,
    apply:(h,t)=>{ h.luk+=[5,13,32][t-1]; h.flatCrit+=[5,13,30][t-1]; h.flatEffRes+=[6,16,36][t-1]; } },
  { id:'vampire', name:'การ์ดกระหายเลือด', iconKey:'demon_katana', color:'#e11d48',
    desc:(t)=>`+${[2,6,16][t-1]} STR/VIT, ดูดเลือด +${[8,18,35][t-1]}% จากดาเมจ`,
    apply:(h,t)=>{ h.str+=[2,6,16][t-1]; h.vit+=[2,6,16][t-1]; h.lifesteal+=[8,18,35][t-1]; } },
  { id:'hero_soul', name:'การ์ดจิตวิญญาณผู้กล้า', iconKey:'excalibur', color:'#fbbf24',
    desc:(t)=>`All Stats +${[2,5,13][t-1]}, +${[15,45,110][t-1]} HP, +${[8,22,55][t-1]} MP`,
    apply:(h,t)=>{ const s=[2,5,13][t-1]; h.str+=s; h.int+=s; h.vit+=s; h.agi+=s; h.dex+=s; h.luk+=s; h.flatHp+=[15,45,110][t-1]; h.flatMp+=[8,22,55][t-1]; } }
];

/* CLASS SYSTEM DATA */
/* ============================================================
 * CLASS SYSTEM — 10 Main Classes + 45 Fusion + 10 Pure
 * ============================================================ */

// Helper: damage source resolver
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

// Apply hero buff to active value (real-time)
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

// Deal damage with full animation + lifesteal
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
      execute:(h,e)=>{ const goldCost=Math.min(h.gold||0,100+state.floor*8); const goldSpent=goldCost; if(goldSpent>0){ h.gold-=goldSpent; const pwr=h.matk*1.5+goldSpent*3; dealDamage(h,e,pwr,'mdef',{skillName:`Pay-to-Cast (-${goldSpent}G)`,color:'#eab308',pierce:0.6}); } else { const pwr=h.matk*1.0; dealDamage(h,e,pwr,'mdef',{skillName:'Pay-to-Cast (没钱)',color:'#eab308'}); } finishHeroAction(); }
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
  // Try both orderings to find the defined fusion
  const opt1 = c1 + '+' + c2;
  const opt2 = c2 + '+' + c1;
  if (FUSION_DEFS[opt1]) return opt1;
  if (FUSION_DEFS[opt2]) return opt2;
  // Fallback: return sorted (for lookup display)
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

/* ============== */
const WEAPONS = {
  rusty: { id:'rusty', name:'ดาบฝึกหัด', icon:'rusty', atk:4, matk:0, def:1, mdef:0, spd:0, crit:0, effHit:0, desc:'อาวุธเริ่มต้น (+4 ATK, +1 DEF)', trait:null },
  knight_sword: { id:'knight_sword', name:'ดาบอัศวินผู้พิทักษ์', icon:'knight_sword', atk:18, matk:4, def:8, mdef:5, spd:2, crit:5, effHit:5, desc:'+18 ATK, +8 DEF/MDEF, +5% CRIT', trait:'guard_counter' },
  arcane_staff: { id:'arcane_staff', name:'คทาผลึกอาร์เคน', icon:'arcane_staff', atk:6, matk:24, def:2, mdef:10, spd:3, crit:5, effHit:15, desc:'+24 MATK, +10 MDEF, +15% Effect Hit, ฟื้นฟู +4 MP/เทิร์น', trait:'mp_regen' },
  shadow_dagger: { id:'shadow_dagger', name:'มีดคู่เงามืด', icon:'shadow_dagger', atk:15, matk:6, def:2, mdef:2, spd:12, crit:16, effHit:12, desc:'+15 ATK, +12 SPD, +16% CRIT Rate, +12% Effect Hit', trait:'poison_edge' },
  blood_axe: { id:'blood_axe', name:'ขวานโลหิตสังหาร', icon:'blood_axe', atk:38, matk:0, def:6, mdef:4, spd:2, crit:12, effHit:12, desc:'+38 ATK, +12% CRIT, ดูดเลือด +12% และโอกาสติดเลือดไหล', trait:'blood_drain' },
  thunder_spear: { id:'thunder_spear', name:'หอกสายฟ้าอัสนี', icon:'thunder_spear', atk:28, matk:18, def:5, mdef:5, spd:16, crit:15, effHit:18, desc:'+28 ATK, +18 MATK, +16 SPD, โจมตีปกติมีโอกาสสตั๊น', trait:'shock_hit' },
  holy_mace: { id:'holy_mace', name:'ค้อนศักดิ์สิทธิ์แห่งแสง', icon:'holy_mace', atk:24, matk:24, def:15, mdef:15, spd:4, crit:8, effHit:12, desc:'+24 ATK/MATK, +15 DEF/MDEF, ฟื้นฟู 6% HP เมื่อเริ่มเทิร์น', trait:'holy_regen' },
  demon_katana: { id:'demon_katana', name:'ดาบคาตานะอสูรโลกันตร์', icon:'demon_katana', atk:62, matk:15, def:8, mdef:8, spd:18, crit:25, effHit:22, desc:'+62 ATK, +18 SPD, +25% CRIT, ตีติดเผาไหม้ & ดูดเลือด +15%', trait:'hell_blade' },
  astral_tome: { id:'astral_tome', name:'คัมภีร์ดาราจักรนิรันดร์', icon:'astral_tome', atk:12, matk:72, def:10, mdef:22, spd:12, crit:18, effHit:32, desc:'+72 MATK, +22 MDEF, +32% Effect Hit, ฟื้นฟู +10 MP/เทิร์น', trait:'astral_magic' },
  excalibur: { id:'excalibur', name:'ดาบศักดิ์สิทธิ์เอ็กซ์คาลิเบอร์', icon:'excalibur', atk:55, matk:35, def:20, mdef:20, spd:14, crit:20, effHit:20, desc:'+55 ATK, +35 MATK, +20 DEF/MDEF, +20% CRIT, ฟื้นฟู HP/MP', trait:'excalibur' }
};

const BIOMES = [
  { max:5,  name:'สุสานหินโบราณ (ชั้น 1-5)',     sky:'#181526', wall:'#2b2640', floor:'#3a3454' },
  { max:10, name:'ถ้ำพิษมรณะ (ชั้น 6-10)',        sky:'#0f201d', wall:'#1b3832', floor:'#254a42' },
  { max:15, name:'ป้อมปราการลาวา (ชั้น 11-15)',   sky:'#241013', wall:'#421c20', floor:'#592529' },
  { max:20, name:'บัลลังก์จอมมาร (ชั้น 16-20)',   sky:'#1a0b26', wall:'#311447', floor:'#431c5e' }
];

function createEnemyBase(floor) {
  if (floor === 5) return {
    name:'ราชาออร์ค วอร์ลอร์ด', type:'มินิบอส ชั้น 5', isBoss:true, sprite:'boss5',
    maxHp:230, hp:230, atk:24, matk:10, def:10, mdef:6, spd:18,
    crit:12, critDmg:165, effHit:20, effRes:15, ct:0, status:{},
    specialName:'คำรามทุบปฐพี', specialType:'stun', specialCd:3, cd:2 };
  if (floor === 10) return {
    name:'ลิชลอร์ด เนโครแมนเซอร์', type:'มินิบอส ชั้น 10', isBoss:true, sprite:'boss10',
    maxHp:460, hp:460, atk:22, matk:44, def:14, mdef:22, spd:25,
    crit:15, critDmg:170, effHit:32, effRes:25, ct:0, status:{},
    specialName:'คำสาปพิษทมิฬ', specialType:'poison', specialCd:2, cd:1 };
  if (floor === 15) return {
    name:'อัศวินมังกรโลกันตร์', type:'มินิบอส ชั้น 15', isBoss:true, sprite:'boss15',
    maxHp:820, hp:820, atk:62, matk:48, def:28, mdef:24, spd:32,
    crit:20, critDmg:180, effHit:38, effRes:32, ct:0, status:{},
    specialName:'ลมหายใจเพลิงนรก', specialType:'burn', specialCd:2, cd:1 };
  if (floor === 20) return {
    name:'จอมมาร มาลาคอร์', type:'บอสใหญ่ ชั้น 20', isBoss:true, isFinalBoss:true, sprite:'boss20',
    maxHp:1450, hp:1450, atk:88, matk:85, def:38, mdef:38, spd:40,
    crit:25, critDmg:190, effHit:48, effRes:42, ct:0, status:{},
    specialName:'มหาเวทอเวจีทลายสวรรค์', specialType:'apocalypse', specialCd:2, cd:1 };

  const pools = [
    { min:1, max:4, list:[
      { name:'สไลม์เขียว', sprite:'slime', hpM:0.85, atkM:0.85, matkM:0.5, defM:0.7, spdM:0.85, sp:'poison', spName:'พ่นเมือกพิษ' },
      { name:'ก็อบลินโจร', sprite:'goblin', hpM:0.9, atkM:1.0, matkM:0.4, defM:0.8, spdM:1.1, sp:'bleed', spName:'มีดสั้นกรีดเลือด' },
      { name:'โครงกระดูกนักรบ', sprite:'skeleton', hpM:1.0, atkM:1.05, matkM:0.4, defM:1.0, spdM:0.95, sp:'defdown', spName:'ฟันทำลายเกราะ' },
      { name:'ค้างคาวเงา', sprite:'bat', hpM:0.75, atkM:0.9, matkM:0.8, defM:0.6, spdM:1.35, sp:'bleed', spName:'ดูดเลือด' }
    ]},
    { min:6, max:9, list:[
      { name:'ออร์คนักรบคลั่ง', sprite:'orc', hpM:1.15, atkM:1.15, matkM:0.4, defM:1.1, spdM:0.9, sp:'stun', spName:'ทุบกระแทก' },
      { name:'สไลม์พิษมรณะ', sprite:'slime', hpM:1.0, atkM:0.85, matkM:1.0, defM:0.9, spdM:0.95, sp:'poison', spName:'กรดพิษเข้มข้น' },
      { name:'จอมเวททมิฬ', sprite:'mage', hpM:0.85, atkM:0.6, matkM:1.3, defM:0.75, spdM:1.1, sp:'burn', spName:'ลูกไฟอเวจี' },
      { name:'โครงกระดูกอัศวิน', sprite:'skeleton', hpM:1.05, atkM:1.1, matkM:0.5, defM:1.2, spdM:1.0, sp:'defdown', spName:'แทงทะลุเกราะ' }
    ]},
    { min:11, max:14, list:[
      { name:'โกเลมลาวา', sprite:'golem', hpM:1.3, atkM:1.1, matkM:0.8, defM:1.4, spdM:0.75, sp:'burn', spName:'กำปั้นหินหลอมเหลว' },
      { name:'นักบวชปีศาจ', sprite:'mage', hpM:0.9, atkM:0.65, matkM:1.35, defM:0.85, spdM:1.15, sp:'poison', spName:'คำสาปเน่าเปื่อย' },
      { name:'ขุนพลออร์ค', sprite:'orc', hpM:1.2, atkM:1.25, matkM:0.5, defM:1.15, spdM:0.95, sp:'stun', spName:'ฟาดมึนงง' }
    ]},
    { min:16, max:19, list:[
      { name:'อัศวินแห่งความตาย', sprite:'dknight', hpM:1.2, atkM:1.25, matkM:0.85, defM:1.25, spdM:1.15, sp:'bleed', spName:'ดาบอาบเลือด' },
      { name:'โกเลมโลกันตร์', sprite:'golem', hpM:1.35, atkM:1.15, matkM:0.95, defM:1.45, spdM:0.85, sp:'burn', spName:'ระเบิดลาวา' },
      { name:'อาร์คเมจปีศาจ', sprite:'mage', hpM:0.95, atkM:0.7, matkM:1.4, defM:0.95, spdM:1.25, sp:'defdown', spName:'สลายเกราะเวท' }
    ]}
  ];

  const pf = Math.min(floor, 19);
  const pool = pools.find(p => pf >= p.min && pf <= p.max).list;
  const tpl = pool[Math.floor(Math.random() * pool.length)];

  const maxHp = Math.round((48 + floor * 22 + Math.pow(floor, 1.55) * 2.2) * tpl.hpM);
  const atk = Math.round((8 + floor * 2.8) * tpl.atkM);
  const matk = Math.round((6 + floor * 2.6) * tpl.matkM);
  const def = Math.round((2 + floor * 1.15) * tpl.defM);
  const mdef = Math.round((2 + floor * 1.05) * tpl.defM);
  const spd = Math.round((11 + floor * 1.05) * tpl.spdM);

  return {
    name:`${tpl.name} Lv.${floor}`, type:'มอนสเตอร์', isBoss:false, sprite:tpl.sprite,
    maxHp, hp:maxHp, atk, matk, def, mdef, spd,
    crit:5 + Math.floor(floor * 0.7), critDmg:150 + floor * 2,
    effHit:10 + floor * 1.4, effRes:5 + floor * 1.3,
    ct:0, status:{},
    specialName:tpl.spName, specialType:tpl.sp, specialCd:3, cd:2
  };
}

/* DIFFICULTY (ปรับตัวเลขตรงนี้เพื่อบาลานซ์) */
const DIFF = { perFloor: 0.05, endless: 0.12, hpBoost: 1.3 };

function createEnemyForFloor(floor) {
  let e;
  if (floor > 20 && floor % 5 === 0) {
    // Endless: บอสวนกลับมาทุก 5 ชั้น (จอมมาร -> มังกร -> ลิช -> ออร์ค)
    const bf = [20, 15, 10, 5][(floor / 5 - 5) % 4];
    e = createEnemyBase(bf);
    e.name += ' (คลั่ง)';
    e.type = `บอส Endless ชั้น ${floor}`;
  } else {
    e = createEnemyBase(floor);
  }
  const k = 1 + (floor - 1) * DIFF.perFloor + Math.max(0, floor - 20) * DIFF.endless;
  const hpK = 1 + (k - 1) * DIFF.hpBoost;
  const defK = 1 + (k - 1) * 0.7;
  const spdK = 1 + (k - 1) * 0.35;
  e.maxHp = Math.round(e.maxHp * hpK); e.hp = e.maxHp;
  e.atk = Math.round(e.atk * k);
  e.matk = Math.round(e.matk * k);
  e.def = Math.round(e.def * defK);
  e.mdef = Math.round(e.mdef * defK);
  e.spd = Math.round(e.spd * spdK);
  e.crit = Math.min(60, Math.round(e.crit + (k - 1) * 6));
  e.effHit = Math.round(e.effHit + (k - 1) * 12);
  e.effRes = Math.round(e.effRes + (k - 1) * 10);
  return e;
}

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
  // Capture ratios safely (avoid NaN from null/undefined mp)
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

  // Apply class bonuses (after cards so stat bonuses stack correctly)
  applyClassBonuses(h);

  const w = h.weapon;
  if (w.trait === 'blood_drain') h.lifesteal += 12;
  if (w.trait === 'hell_blade') h.lifesteal += 15;
  // Merchant passive: +2% ATK/MATK per 100 Gold (capped)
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
  // Cleric passive: +25% EffRES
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
// Slot 1: Attack (always), Slot 2 & 3: Class skills (empty until floor 7),
// Slot 4: Ultimate (when fusion unlocked) OR weapon skill (fallback),
// Slot 5: Heal, Slot 6: Guard
const SKILLS = [
  { id:'attack', name:'⚔️ โจมตีปกติ', cost:0, mpGain:6, desc:()=>`กายภาพ 100% ATK (+6 MP)`, dynamic:false },
  { id:'class1', name:'❓ สกิลอาชีพ 1', cost:0, desc:()=>`ยังไม่เลือกอาชีพ — ผ่านชั้น 7 เพื่อปลดล็อก`, dynamic:true },
  { id:'class2', name:'❓ สกิลอาชีพ 2', cost:0, desc:()=>`ยังไม่เลือกอาชีพ — ผ่านชั้น 7 เพื่อปลดล็อก`, dynamic:true },
  { id:'special', name:'⭐ Ultimate', cost:0, desc:()=>`ปลดล็อกเมื่อเลือกอาชีพที่ 2 (ชั้น 14)`, dynamic:true },
  { id:'heal', name:'✨ ฟื้นฟูศักดิ์สิทธิ์', cost:14, desc:()=>`ฮีล HP (INT+VIT) และล้างดีบัฟ 1 อย่าง`, dynamic:false },
  { id:'guard', name:'🛡️ ตั้งรับ & ชาร์จ', cost:0, mpGain:20, desc:()=>`ลดดาเมจรับ 50% 1 เทิร์น (+20 MP)`, dynamic:false }
];

/* สกิลพิเศษตามอาวุธ (fallback slot 4 ถ้ายังไม่มี Ultimate) */
const WEAPON_SKILLS = {
  rusty: { name:'💢 ฟันสุดแรง', cost:26, kind:'phys', mult:2.6, recoil:10,
    desc:'กายภาพ 260% ATK | ผลเสีย: เสีย HP 10%' },
  knight_sword: { name:'⚖️ ดาบพิพากษา', cost:34, kind:'phys', mult:3.1, self:[['defdown',3]],
    desc:'กายภาพ 310% ATK | ผลเสีย: เกราะแตก 3 เทิร์น' },
  arcane_staff: { name:'☄️ อุกกาบาตอาร์เคน', cost:42, kind:'magic', mult:3.6, pierce:0.5, enemy:[['burn',55,3]], self:[['defdown',2]], recoil:6,
    desc:'เวท 360% MATK ทะลุ MDEF 50% + เผาไหม้ | ผลเสีย: เสีย HP 6%, เกราะแตก 2 เทิร์น' },
  shadow_dagger: { name:'🗡️ พายุคมเงา', cost:34, kind:'phys', mult:1.05, hits:4, critBonus:15, enemy:[['poison',60,3]], self:[['bleed',3]],
    desc:'ฟัน 4 ครั้ง ครั้งละ 105% ATK + พิษ | ผลเสีย: เลือดไหล 3 เทิร์น' },
  blood_axe: { name:'🪓 คลั่งโลหิต', cost:38, kind:'phys', mult:3.5, enemy:[['bleed',70,3]], recoil:18,
    desc:'กายภาพ 350% ATK + เลือดไหล | ผลเสีย: เสีย HP 18%' },
  thunder_spear: { name:'⚡ อสุนีบาตพิโรธ', cost:40, kind:'hybrid', mult:2.3, enemy:[['stun',85,1]], self:[['defdown',3]],
    desc:'ผสม 230% (ATK+MATK) สตั๊นสูง | ผลเสีย: เกราะแตก 3 เทิร์น' },
  holy_mace: { name:'🌟 ทัณฑ์สวรรค์', cost:42, kind:'hybrid', mult:2.2, pierce:0.3, self:[['defdown',2]], recoil:8,
    desc:'ผสม 220% (ATK+MATK) ทะลุเกราะ 30% | ผลเสีย: เสีย HP 8%, เกราะแตก 2 เทิร์น' },
  demon_katana: { name:'👹 อสูรเพลิงนรก', cost:48, kind:'phys', mult:3.9, enemy:[['burn',75,3]], self:[['burn',3]],
    desc:'กายภาพ 390% ATK + เผาไหม้ | ผลเสีย: ผู้กล้าติดเผาไหม้ 3 เทิร์น' },
  astral_tome: { name:'🌌 ดาราถล่มจักรวาล', cost:55, kind:'magic', mult:4.4, pierce:0.5, enemy:[['poison',70,3],['burn',70,3]], self:[['stun',1]],
    desc:'เวท 440% MATK ทะลุ MDEF 50% + พิษ/เผาไหม้ | ผลเสีย: ผู้กล้าสตั๊น 1 เทิร์น' },
  excalibur: { name:'✨ แสงสุดท้ายเอ็กซ์คาลิเบอร์', cost:52, kind:'hybrid', mult:3.0, pierce:0.3, critBonus:10, recoil:15, self:[['defdown',2]],
    desc:'ผสม 300% (ATK+MATK) ทะลุเกราะ 30% | ผลเสีย: เสีย HP 15%, เกราะแตก 2 เทิร์น' }
};

function resolveSkill(sk) {
  if (!sk) return sk;
  // Slot 2 & 3: class skills
  if (sk.id === 'class1' || sk.id === 'class2') {
    const skills = getClassSkills();
    const idx = sk.id === 'class1' ? 0 : 1;
    if (skills[idx]) {
      const cs = skills[idx];
      let cost = cs.cost;
      // Spellweaver fusion: -50% MP cost
      if (state.hero.status.mp_reduce && cost > 0) cost = Math.max(0, Math.round(cost * 0.5));
      return { id: cs.id, name: cs.name, cost, desc: cs.desc, _classSkill: cs };
    }
    // No class skill available
    return { id: sk.id, name: sk.name, cost: 0, desc: sk.desc, _locked: true };
  }
  // Slot 4: Ultimate if fusion unlocked, else weapon skill
  if (sk.id === 'special') {
    const ult = getUltimateSkill();
    if (ult) {
      let cost = ult.cost;
      if (state.hero.status.mp_reduce && cost > 0) cost = Math.max(0, Math.round(cost * 0.5));
      return { id: ult.id, name: '👑 ' + ult.name, cost, desc: ult.desc, _ult: ult };
    }
    // Fall back to weapon skill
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

  // ผลเสียต่อผู้กล้า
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
  // Apply class start-of-battle passives (shield, skeleton, etc.)
  applyClassPassivesOnStart(state.hero, e);
  // Bard tempo: slow enemy SPD
  if (state.hero.classes && state.hero.classes.includes('bard')) {
    e.spd = Math.round(e.spd * 0.9);
  }
  // Berserker blood rage: dynamic ATK based on missing HP (apply via status flag, will be computed in dealDamage)
  if (state.hero.classes && state.hero.classes.includes('berserker')) {
    state.hero.status.berserk_passive = 1; // marker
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

  // Guard lasts 1 turn — clear at start of own turn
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
    // Class passives that tick at start of hero turn
    if (unit.classes && unit.classes.includes('mage')) {
      // Mana Flow: +10% Max MP each turn
      const mpGain = Math.round(unit.maxMp * 0.10);
      unit.mp = Math.min(unit.maxMp, unit.mp + mpGain);
      spawnFloat(120, 100, `+${mpGain} MP (กระแสเวทย์)`, '#3da9fc');
    }
    if (unit.classes && unit.classes.includes('cleric')) {
      // Blessing of Light: heal 5% Max HP
      const heal = Math.round(unit.maxHp * 0.05);
      if (unit.hp < unit.maxHp) {
        unit.hp = Math.min(unit.maxHp, unit.hp + heal);
        spawnFloat(120, 120, `+${heal} (พรแห่งแสง)`, '#fde047');
      }
    }
    // Heal regen buff (Choir Seraph)
    if (unit.status.heal_regen) {
      const heal = Math.round(unit.maxHp * 0.10);
      unit.hp = Math.min(unit.maxHp, unit.hp + heal);
      spawnFloat(120, 130, `+${heal} (Hymn)`, '#fde047');
      unit.status.heal_regen--;
      if (unit.status.heal_regen <= 0) delete unit.status.heal_regen;
    }
    // MP regen buff
    if (unit.status.mp_regen_buff) {
      const g = Math.round(unit.maxMp * 0.10);
      unit.mp = Math.min(unit.maxMp, unit.mp + g);
      unit.status.mp_regen_buff--;
      if (unit.status.mp_regen_buff <= 0) delete unit.status.mp_regen_buff;
    }
    // Berserk serum countdown
    if (unit.status.berserk_turns) {
      unit.status.berserk_turns--;
      if (unit.status.berserk_turns <= 0) { delete unit.status.berserk_atk; delete unit.status.berserk_turns; }
    }
    // MP reduce buff (Spellweaver)
    if (unit.status.mp_reduce) {
      unit.status.mp_reduce--;
      if (unit.status.mp_reduce <= 0) delete unit.status.mp_reduce;
    }
  }

  // DoT effects
  ['poison', 'burn', 'bleed'].forEach(st => {
    if (unit.status[st] && unit.status[st] > 0) {
      let dmg = 0, label = '', col = '#fff';
      if (st === 'poison') { dmg = Math.max(3, Math.round(unit.maxHp * 0.06)); label = 'พิษ'; col = '#52b788'; }
      if (st === 'burn') { dmg = Math.max(4, Math.round(unit.maxHp * 0.07)); label = 'เผาไหม้'; col = '#fb8500'; }
      if (st === 'bleed') { dmg = Math.max(4, Math.round(unit.maxHp * 0.065)); label = 'เลือดไหล'; col = '#ff4d6d'; }
      // Philosopher DoT boost
      if (unit.status.dot_boost) dmg *= unit.status.dot_boost;
      // Alchemist2 fusion DoT boost
      if (!isHero && state.hero.status.dot_boost) dmg *= state.hero.status.dot_boost;
      unit.hp = Math.max(0, unit.hp - dmg);
      spawnFloat(isHero ? 120 : 355, 115, `-${dmg} (${label})`, col);
      addLog(`${name} โดนดาเมจ${label} -${dmg} HP`, isHero ? 'log-enemy' : 'log-hero');
      unit.status[st]--;
      if (unit.status[st] <= 0) delete unit.status[st];
    }
  });

  // Rune mark (Spellstalker): explode for bonus damage at start of enemy turn
  if (!isHero && unit.status.rune_mark && unit.status.rune_mark > 0) {
    const dmg = Math.round(state.hero.matk * 1.5);
    unit.hp = Math.max(0, unit.hp - dmg);
    spawnFloat(355, 95, `ตราระเบิด! -${dmg}`, '#8b5cf6');
    addLog(`🔮 ตราเวทระเบิด! ${name} -${dmg}`, 'log-hero');
    unit.status.rune_mark--;
    if (unit.status.rune_mark <= 0) delete unit.status.rune_mark;
  }

  // Buff/debuff duration tick down
  ['defdown', 'atk_down', 'mdef_down', 'slow', 'confuse', 'shield_acid'].forEach(b => {
    if (unit.status[b] && unit.status[b] > 0) {
      // atk_down/defdown with value 99 means permanent this fight
      if (unit.status[b] === 99) return;
      unit.status[b]--;
      if (unit.status[b] <= 0) delete unit.status[b];
    }
  });
  // Self-buffs (hero)
  if (isHero) {
    ['buff_atk','buff_matk','buff_def','buff_spd','buff_crit','lifesteal_buff','counter','iron_fortress','evade_next','immortal','debuff_immune','double_turn','gold_shield'].forEach(b => {
      if (unit.status[b] && unit.status[b] > 0) {
        unit.status[b]--;
        if (unit.status[b] <= 0) {
          // Special: clear berserk_atk when berserk_turns ends (handled above)
          if (b === 'counter') delete unit.status.counter_dmg;
          delete unit.status[b];
        }
      }
    });
  }

  if (unit.hp <= 0) return { dead:true, skipped:true };

  // Confuse: random action / self-damage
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
  // Debuff immune (Cleric etc.)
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
  // Find by ID across SKILLS list AND any class/ult skill ID
  let rawSk = SKILLS.find(s => s.id === skillId);
  if (!rawSk) {
    // Could be a class skill id like 'cs_knight_1' — synthesize a stub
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

  // Guard
  if (skillId === 'guard') {
    h.status.guard = true;
    playSfx('heal');
    spawnParticles(125, 160, '#38bdf8', 10);
    spawnFloat(125, 110, 'ตั้งรับ +20 MP', '#38bdf8');
    addLog('ผู้กล้าตั้งโล่ป้องกัน (ลดดาเมจ 50%) และชาร์จ +20 MP', 'log-hero');
    finishHeroAction();
    return;
  }

  // Heal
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

  // Ultimate (slot 4 when fusion unlocked)
  if (skill._ult) {
    skill._ult.execute(h, e);
    return;
  }
  // Weapon skill (slot 4 fallback)
  if (skillId === 'special' && skill._ws) {
    performSpecial(h, e, skill);
    return;
  }
  // Class skill
  if (skill._classSkill) {
    skill._classSkill.execute(h, e);
    return;
  }

  // Basic attack
  const hitChance = Math.min(99, h.hitRate - Math.floor(e.spd * 0.25));
  if (Math.random() * 100 > hitChance) {
    playSfx('miss');
    spawnFloat(355, 115, 'MISS!', '#94a3b8');
    addLog(`ผู้กล้าใช้ ${skill.name} แต่ศัตรูหลบได้!`, 'log-hero');
    finishHeroAction();
    return;
  }

  // Attack
  if (skillId === 'attack') {
    const res = calcDamage(h.atk, e.def, h.critRate, h.critDmg, e.status.defdown, false);
    e.hp = Math.max(0, e.hp - res.dmg);
    anim.enemyFlash = 10;
    playSfx(res.isCrit ? 'crit' : 'hit');
    spawnParticles(355, 160, res.isCrit ? '#facc15' : '#ffffff', res.isCrit ? 18 : 10);
    spawnFloat(355, 115, `${res.isCrit ? 'CRIT! ' : ''}-${res.dmg}`, res.isCrit ? '#facc15' : '#ffffff');
    addLog(`ผู้กล้าใช้ ${skill.name} ทำดาเมจ ${res.dmg}${res.isCrit ? ' (คริติคอล!)' : ''}`, res.isCrit ? 'log-crit' : 'log-hero');
    // Weapon traits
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
    // Skeleton attack at end of hero turn
    const h = state.hero;
    if (h.status.skeleton && h.status.skeleton > 0 && state.enemy.hp > 0) {
      skeletonAttack(h, state.enemy);
      // sk_double bonus attack
      if (h.status.sk_double && h.status.sk_double > 0) {
        skeletonAttack(h, state.enemy);
        h.status.sk_double--;
        if (h.status.sk_double <= 0) delete h.status.sk_double;
      }
    }
    // Check for double_turn bonus (War Skald etc.)
    if (h.status.double_turn && h.status.double_turn > 0) {
      // Don't decrement here — processStartTurnStatus handles it
      // Just give immediate bonus turn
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

    // Evade: passive evasion + evade_next buff (100%)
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
    // Shield absorbs damage first
    if (h.status.shield && h.status.shield > 0) {
      const absorbed = Math.min(h.status.shield, finalDmg);
      h.status.shield -= absorbed;
      finalDmg -= absorbed;
      spawnFloat(120, 95, `โล่ -${absorbed}`, '#38bdf8');
      if (h.status.shield <= 0) {
        delete h.status.shield;
        // Steam Tank Corrosive Shield: counter with poison + def down on attacker
        if (h.status.shield_acid) {
          tryApplyStatus(h, e, 'poison', 80, 3, false);
          tryApplyStatus(h, e, 'atk_down', 70, 2, false);
          tryApplyStatus(h, e, 'defdown', 70, 2, false);
        }
      }
    }
    // Gold shield: refund 50% of shield-absorbed damage as gold
    if (h.status.gold_shield && absorbed && absorbed > 0) {
      const refund = Math.round(absorbed * 0.5);
      h.gold = (h.gold || 0) + refund;
      spawnFloat(120, 80, `+${refund}G (คืน)`, '#fbbf24');
    }
    // Apply damage
    h.hp = Math.max(0, h.hp - finalDmg);
    anim.heroFlash = 10;
    playSfx(dmgRes.isCrit ? 'crit' : 'hit');
    spawnParticles(125, 160, '#ff4d6d', dmgRes.isCrit ? 15 : 9);
    spawnFloat(125, 115, `${dmgRes.isCrit ? 'CRIT! ' : ''}-${finalDmg}`, '#ff4d6d');

    // Counter attack (Knight Iron Fortress / Vanguard Shadow / etc.)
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

    // Berserker passive: blood rage (handled in dealDamage via status, but ensure visible)
    finishEnemyAction();
  }, 400);
}

function finishEnemyAction() {
  updateUI();
  if (state.hero.hp <= 0) {
    // Immortal: don't die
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

  // HP ไม่ฟื้นระหว่างชั้น (ฟื้น MP เล็กน้อยเท่านั้น)
  const h = state.hero;
  const mpRec = Math.round(h.maxMp * (state.enemy.isBoss ? 0.45 : 0.2));
  h.mp = Math.min(h.maxMp, h.mp + mpRec);
  addLog(`ชนะชั้น ${f}! ฟื้นฟู +${mpRec} MP (HP ไม่ฟื้น)`, 'log-heal');

  // Merchant passive: +40% gold from enemies (handled in reward)
  // Class selection takes priority over normal rewards at floors 7 and 14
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

/* CLASS SELECTION MODAL */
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

  // ฟังก์ชันช่วยสลับตำแหน่งอาเรย์ (Fisher-Yates Shuffle)
  const shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  let randomFive;
  if (isFirstClass || !existingClass) {
    // ชั้น 7: สุ่ม 5 อาชีพจากทั้งหมด 10 อาชีพ
    randomFive = shuffle([...MAIN_CLASS_IDS]).slice(0, 5);
  } else {
    // ชั้น 14: การันตีอาชีพเดิม 1 อาชีพ + สุ่มอาชีพอื่นอีก 4 อาชีพ แล้วคละลำดับ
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
  // Continue to normal reward (card or weapon) after class selection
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
    // Use rawSk.id (slot id like 'class1', 'class2', 'special') so resolveSkill can re-resolve correctly
    return `
      <button class="act-btn${ultClass}" ${disabled ? 'disabled' : ''} onclick="playerAction('${rawSk.id}')">
        <div class="act-name"><span>${idx + 1}. ${sk.name}</span>${costHtml}</div>
        <div class="act-desc">${descText}</div>
      </button>`;
  }).join('');

  // Class info box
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

/* 8. CANVAS LOOP */
function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    anim.particles.push({
      x, y, vx:(Math.random() - 0.5) * 5, vy:(Math.random() - 0.8) * 5,
      life:22 + Math.random() * 14, color, size:3 + Math.floor(Math.random() * 3)
    });
  }
}
function spawnFloat(x, y, text, color) { anim.floats.push({ x, y, text, color, life:45 }); }

function renderCanvas() {
  const cvs = document.getElementById('battleCanvas');
  const ctx = cvs.getContext('2d');
  const W = cvs.width, H = cvs.height;
  anim.tick++;

  const biome = BIOMES.find(b => state.floor <= b.max) || BIOMES[3];

  ctx.fillStyle = biome.sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = biome.wall;
  ctx.fillRect(0, 40, W, 145);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let row = 45; row < 180; row += 18) {
    const offset = (row % 36 === 0) ? 0 : 18;
    for (let col = -18 + offset; col < W; col += 36) ctx.fillRect(col, row, 32, 14);
  }

  [85, 240, 395].forEach(tx => {
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(tx - 2, 90, 4, 16);
    const flicker = (Math.sin(anim.tick * 0.25 + tx) > 0) ? 2 : 0;
    ctx.fillStyle = '#f97316';
    ctx.fillRect(tx - 4, 80 - flicker, 8, 10 + flicker);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tx - 2, 83 - flicker, 4, 5);
  });

  ctx.fillStyle = biome.floor;
  ctx.fillRect(0, 185, W, H - 185);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 185, W, 5);
  for (let x = 0; x < W; x += 32) ctx.fillRect(x, 185, 2, H - 185);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(92 + anim.heroXOffset, 206, 66, 10);

  const bobH = Math.round(Math.sin(anim.tick * 0.1) * 2);
  const hx = 90 + anim.heroXOffset;
  const hy = 132 + bobH;
  const hTint = anim.heroFlash > 0 ? '#ffffff' : null;
  if (anim.heroFlash > 0) anim.heroFlash--;

  if (state.hero) {
    drawPixelGrid(ctx, SPRITES.hero.grid, SPRITES.hero.pal, hx, hy, 4.5, false, hTint);
    const wIcon = WEAPON_ICONS[state.hero.weapon.icon] || WEAPON_ICONS.rusty;
    drawPixelGrid(ctx, wIcon.g, wIcon.pal, hx + 52, hy + 18, 3.5, false, hTint);

    if (state.hero.status.guard) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(hx - 6, hy - 4, 84, 80);
    }
  }

  const e = state.enemy;
  if (e && e.hp > 0) {
    const sp = SPRITES[e.sprite] || SPRITES.slime;
    const scale = e.isFinalBoss ? 6.2 : (e.isBoss ? 5.5 : 4.5);
    const bobE = Math.round(Math.cos(anim.tick * 0.09) * 2);
    const ex = (e.isBoss ? 315 : 325) + anim.enemyXOffset;
    const ey = (e.isFinalBoss ? 105 : (e.isBoss ? 116 : 132)) + bobE;
    const eTint = anim.enemyFlash > 0 ? '#ffffff' : null;
    if (anim.enemyFlash > 0) anim.enemyFlash--;

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(ex + 6, 206, 14 * scale, 10);
    drawPixelGrid(ctx, sp.grid, sp.pal, ex, ey, scale, true, eTint);
  }

  for (let i = anim.particles.length - 1; i >= 0; i--) {
    const p = anim.particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life--;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    if (p.life <= 0) anim.particles.splice(i, 1);
  }

  ctx.font = 'bold 13px "Noto Sans Thai", monospace';
  ctx.textAlign = 'center';
  for (let i = anim.floats.length - 1; i >= 0; i--) {
    const f = anim.floats[i];
    f.y -= 0.7; f.life--;
    ctx.fillStyle = '#000';
    ctx.fillText(f.text, f.x + 1, f.y + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    if (f.life <= 0) anim.floats.splice(i, 1);
  }

  requestAnimationFrame(renderCanvas);
}

/* 9. CONTROLS */
document.getElementById('btnSound').onclick = function () {
  soundEnabled = !soundEnabled;
  this.textContent = soundEnabled ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด';
};
document.getElementById('btnRestart').onclick = () => startNewGame();
document.getElementById('btnHelp').onclick = () => document.getElementById('helpModal').classList.add('active');
function closeHelp() { document.getElementById('helpModal').classList.remove('active'); }

window.addEventListener('keydown', (ev) => {
  const idx = parseInt(ev.key, 10) - 1;
  if (idx >= 0 && idx < SKILLS.length) playerAction(SKILLS[idx].id);
});

startNewGame();
requestAnimationFrame(renderCanvas);
