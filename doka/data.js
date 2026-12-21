const PLAYER_COLORS = ['#38bdf8', '#f43f5e', '#22c55e', '#facc15'];

const CLASSES = {
  warrior: {
    id: 'warrior',
    name: 'นักรบ (Warrior)',
    icon: '⚔️',
    hp: 120, mp: 30, atk: 18, def: 12, mg: 6, spd: 10,
    skillName: 'Power Slash',
    skillCost: 10,
    skillDesc: 'ฟันหนัก 1.7x ATK'
  },
  mage: {
    id: 'mage',
    name: 'นักเวท (Mage)',
    icon: '🔮',
    hp: 90, mp: 60, atk: 9, def: 8, mg: 22, spd: 11,
    skillName: 'Fireball',
    skillCost: 12,
    skillDesc: 'เวทไฟ 1.8x MG ทะลุเกราะ'
  },
  thief: {
    id: 'thief',
    name: 'โจร (Thief)',
    icon: '🗡️',
    hp: 100, mp: 40, atk: 14, def: 9, mg: 10, spd: 18,
    skillName: 'Shadow Steal',
    skillCost: 10,
    skillDesc: 'โจมตี 1.3x + ขโมยทอง'
  },
  cleric: {
    id: 'cleric',
    name: 'นักบวช (Cleric)',
    icon: '✨',
    hp: 110, mp: 50, atk: 12, def: 11, mg: 16, spd: 10,
    skillName: 'Holy Light',
    skillCost: 12,
    skillDesc: 'โจมตี 1.3x MG + ฮีล 25 HP'
  }
};

const ITEMS = {
  potion: { id: 'potion', name: 'ยาฟื้นฟู (Potion)', price: 150, desc: 'ฟื้นฟู HP 50 หน่วย' },
  double_dice: { id: 'double_dice', name: 'ลูกเต๋าคู่ (2-Dice)', price: 250, desc: 'ทอยลูกเต๋า 2 ลูกในเทิร์นนี้' },
  warp_wing: { id: 'warp_wing', name: 'ปีกวาร์ป (Warp Wing)', price: 300, desc: 'วาร์ปกลับปราสาทหลวงทันที' },
  atk_up: { id: 'atk_up', name: 'ดาบเหล็กกล้า (+5 ATK)', price: 450, type: 'gear', stat: 'atk', val: 5, desc: 'เพิ่ม ATK ถาวร +5' },
  def_up: { id: 'def_up', name: 'เกราะอัศวิน (+5 DEF)', price: 450, type: 'gear', stat: 'def', val: 5, desc: 'เพิ่ม DEF ถาวร +5' },
  mg_up: { id: 'mg_up', name: 'คทาเวทมนตร์ (+6 MG)', price: 450, type: 'gear', stat: 'mg', val: 6, desc: 'เพิ่ม MG ถาวร +6' }
};

const MONSTERS = {
  low: [
    { name: 'สไลม์เขียว', icon: '🟢', hp: 55, atk: 12, def: 5, mg: 6, spd: 7, gold: 180, exp: 30 },
    { name: 'ก็อบลินโจร', icon: '👺', hp: 65, atk: 15, def: 6, mg: 5, spd: 11, gold: 220, exp: 35 }
  ],
  mid: [
    { name: 'หมาป่าคลั่ง', icon: '🐺', hp: 90, atk: 19, def: 8, mg: 8, spd: 15, gold: 320, exp: 55 },
    { name: 'โกเลมศิลา', icon: '🗿', hp: 115, atk: 20, def: 14, mg: 6, spd: 6, gold: 380, exp: 65 }
  ],
  guardian: { name: 'อัศวินพิทักษ์เมือง', icon: '🛡️', hp: 105, atk: 18, def: 12, mg: 10, spd: 10, gold: 400, exp: 70 },
  boss: { name: 'จอมมารมาลาคอร์', icon: '😈', hp: 220, atk: 27, def: 15, mg: 24, spd: 14, gold: 2500, exp: 200 }
};

// แผนที่ขนาดกลาง 31 ช่อง (วางบน Grid 9x7 -> แปลงเป็นพิกัด Canvas 900x600)
const MAP_TILES = [
  { id: 0,  col: 4, row: 3, type: 'castle',   name: 'ปราสาทหลวง',      neighbors: [1, 4, 8, 12] },
  { id: 1,  col: 4, row: 2, type: 'plains',   name: 'ทุ่งหญ้าเหนือ',    neighbors: [0, 2] },
  { id: 2,  col: 4, row: 1, type: 'shop',     name: 'สมาคมพ่อค้า',     neighbors: [1, 3, 18, 22] },
  { id: 3,  col: 4, row: 0, type: 'town',     name: 'เมืองวอล์คเกอร์',   value: 800,  neighbors: [2, 15, 19] },
  { id: 4,  col: 3, row: 3, type: 'plains',   name: 'ทางแยกตะวันตก',   neighbors: [0, 5] },
  { id: 5,  col: 2, row: 3, type: 'shrine',   name: 'ศาลเจ้าแสง',      neighbors: [4, 6, 18, 26] },
  { id: 6,  col: 1, row: 3, type: 'forest',   name: 'ป่าหมอก',         neighbors: [5, 7] },
  { id: 7,  col: 0, row: 3, type: 'town',     name: 'เมืองลีฟวิลล์',     value: 1000, neighbors: [6, 17, 23] },
  { id: 8,  col: 5, row: 3, type: 'plains',   name: 'ทางแยกตะวันออก',  neighbors: [0, 9] },
  { id: 9,  col: 6, row: 3, type: 'loot',     name: 'หีบสมบัติเก่า',     neighbors: [8, 10, 22, 30] },
  { id: 10, col: 7, row: 3, type: 'mountain', name: 'หุบเขาหิน',       neighbors: [9, 11] },
  { id: 11, col: 8, row: 3, type: 'town',     name: 'เมืองไอออนฟอร์จ',  value: 1000, neighbors: [10, 21, 27] },
  { id: 12, col: 4, row: 4, type: 'plains',   name: 'ทุ่งหญ้าใต้',      neighbors: [0, 13] },
  { id: 13, col: 4, row: 5, type: 'loot',     name: 'ตลาดมืด',         neighbors: [12, 14, 26, 30] },
  { id: 14, col: 4, row: 6, type: 'boss',     name: 'ปราสาทจอมมาร',    neighbors: [13, 25, 29] },

  // NW Quadrant
  { id: 15, col: 2, row: 0, type: 'forest',   name: 'ป่าลึกเหนือ',      neighbors: [3, 16, 18] },
  { id: 16, col: 0, row: 0, type: 'town',     name: 'เมืองวินด์แฮม',    value: 1200, neighbors: [15, 17] },
  { id: 17, col: 0, row: 1, type: 'loot',     name: 'ซากโบราณสถาน',   neighbors: [16, 7, 18] },
  { id: 18, col: 2, row: 1, type: 'shop',     name: 'ร้านตีเหล็ก',      neighbors: [15, 17, 2, 5] },

  // NE Quadrant
  { id: 19, col: 6, row: 0, type: 'mountain', name: 'ยอดเขาหิมะ',       neighbors: [3, 20, 22] },
  { id: 20, col: 8, row: 0, type: 'town',     name: 'เมืองซันสไปร์',     value: 1200, neighbors: [19, 21] },
  { id: 21, col: 8, row: 1, type: 'shrine',   name: 'บ่อน้ำศักดิ์สิทธิ์',  neighbors: [20, 11, 22] },
  { id: 22, col: 6, row: 1, type: 'loot',     name: 'ค่ายโจร',         neighbors: [19, 21, 2, 9] },

  // SW Quadrant
  { id: 23, col: 0, row: 5, type: 'swamp',    name: 'หนองน้ำพิษ',       neighbors: [7, 24, 26] },
  { id: 24, col: 0, row: 6, type: 'town',     name: 'เมืองมูนไลท์',      value: 1400, neighbors: [23, 25] },
  { id: 25, col: 2, row: 6, type: 'shop',     name: 'ตลาดอาวุธใต้',     neighbors: [24, 14, 26] },
  { id: 26, col: 2, row: 5, type: 'forest',   name: 'ป่าทมิฬ',          neighbors: [5, 23, 25, 13] },

  // SE Quadrant
  { id: 27, col: 8, row: 5, type: 'swamp',    name: 'เหมืองร้าง',        neighbors: [11, 28, 30] },
  { id: 28, col: 8, row: 6, type: 'town',     name: 'เมืองโกลด์คราวน์',  value: 1400, neighbors: [27, 29] },
  { id: 29, col: 6, row: 6, type: 'shrine',   name: 'วิหารสงคราม',     neighbors: [28, 14, 30] },
  { id: 30, col: 6, row: 5, type: 'mountain', name: 'ถ้ำมังกร',         neighbors: [9, 27, 29, 13] }
];

function getTileXY(tile) {
  return {
    x: 68 + tile.col * 95,
    y: 55 + tile.row * 81
  };
}