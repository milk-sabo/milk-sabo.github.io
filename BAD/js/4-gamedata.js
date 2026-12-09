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