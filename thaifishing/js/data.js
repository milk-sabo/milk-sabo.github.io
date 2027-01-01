// ==========================================
// GAME DATA & CONFIGURATION (90 SPECIES)
// ==========================================
const GAME_VERSION = 'v3'; // เปลี่ยนเลขเวอร์ชันตรงนี้เวลาอัปเดตเกม
const BAITS = {
  bread:     { id: 'bread',     name: 'ขนมปัง',             price: 0,   qtyPerBuy: 0,  reusable: true,  desc: 'เหยื่อพื้นฐาน ใช้ได้ไม่จำกัด เหมาะกับปลากินพืชและปลาทั่วไป' },
  worm:      { id: 'worm',      name: 'ไส้เดือน',             price: 25,  qtyPerBuy: 10, reusable: false, desc: 'เหยื่อสดธรรมชาติ ใช้ตกปลาคลอง ปลาช่อน ปลานิล ปลาดุก กุ้งก้ามกราม' },
  fermented: { id: 'fermented', name: 'เหยื่อหมัก',           price: 45,  qtyPerBuy: 10, reusable: false, desc: 'กลิ่นแรงดึงดูดปลาหนัง เช่น ปลากด ปลาดุก ปลาสวาย ปลาบึก' },
  shrimp:    { id: 'shrimp',    name: 'กุ้งเป็น / กุ้งสด',    price: 65,  qtyPerBuy: 10, reusable: false, desc: 'เหยื่อชั้นยอดสำหรับ ปลากระพง ปลากด กุ้งก้ามกราม ปลากราย ปูทะเล ปลาเก๋า' },
  livefish:  { id: 'livefish',  name: 'ลูกปลาเหยื่อ',         price: 85,  qtyPerBuy: 10, reusable: false, desc: 'เหยื่อล่าสัตว์ใหญ่ ปลากระพง ปลากด ปลาชะโด ปลากะมง ปลาช่อนทะเล ปลากระเบน' },
  softlure:  { id: 'softlure',  name: 'เหยื่อปลายาง',         price: 260, qtyPerBuy: 1,  reusable: true,  desc: 'เหยื่อปลอมใช้ได้ถาวร! ยอดนิยมสำหรับ ปลากระพง ปลากุเลา ปลากระสูบ ปลาอินทรี' },
  frog:      { id: 'frog',      name: 'กบยาง / เหยื่อผิวน้ำ', price: 320, qtyPerBuy: 1,  reusable: true,  desc: 'เหยื่อปลอมใช้ได้ถาวร! สำหรับล่าปลาช่อน ปลากระสูบ ปลาชะโด ปลากะมง' }
};

const MAPS = [
  {
    id: 'central', shortName: 'ภาคกลาง',
    name: 'ภาคกลาง — แม่น้ำเจ้าพระยา & ลุ่มน้ำกลาง',
    unlockCost: 0, maxDepth: 12, theme: 'central',
    desc: 'หมายเริ่มต้นที่แม่น้ำเจ้าพระยาและลำคลองภาคกลาง น้ำลึก 1-12 เมตร มีทั้งปลาผิวน้ำ กลางน้ำ และสัตว์น้ำก้นแม่น้ำลึกสุด'
  },
  {
    id: 'north', shortName: 'ภาคเหนือ',
    name: 'ภาคเหนือ — แม่น้ำปิง & วังน้ำเหนือ',
    unlockCost: 250, maxDepth: 15, theme: 'north',
    desc: 'สายน้ำเย็นท่ามกลางขุนเขาภาคเหนือ น้ำใสไหลเย็นลึกถึง 15 เมตร มีสัตว์น้ำท้องถิ่นหายากซ่อนตัวอยู่'
  },
  {
    id: 'west', shortName: 'ภาคตะวันตก',
    name: 'ภาคตะวันตก — เขื่อนศรีนครินทร์',
    unlockCost: 500, maxDepth: 20, theme: 'west',
    desc: 'อ่างเก็บน้ำขนาดใหญ่ท่ามกลางป่าตะวันตก น้ำลึก 20 เมตร เต็มไปด้วยนักล่าและปลาน้ำลึก'
  },
  {
    id: 'northeast', shortName: 'ภาคอีสาน',
    name: 'ภาคอีสาน — แม่น้ำโขง',
    unlockCost: 750, maxDepth: 25, theme: 'northeast',
    desc: 'มหานทีแห่งแดนอีสาน กระแสน้ำลึกถึง 25 เมตร ถิ่นอาศัยของปลาน้ำจืดขนาดมหึมาในตำนาน!'
  },
  {
    id: 'east', shortName: 'ภาคตะวันออก',
    name: 'ภาคตะวันออก — ปากอ่าวระยอง-ตราด',
    unlockCost: 950, maxDepth: 15, theme: 'east',
    desc: 'แนวปากอ่าวน้ำกร่อยฝั่งตะวันออก น้ำลึก 15 เมตร แหล่งรวมนักล่าปากอ่าวและสัตว์น้ำเค็ม'
  },
  {
    id: 'south', shortName: 'ภาคใต้',
    name: 'ภาคใต้ — เขื่อนเชี่ยวหลาน & ชายฝั่ง',
    unlockCost: 1450, maxDepth: 25, theme: 'south',
    desc: 'ดินแดนด้ามขวานภูเขาหินปูน น้ำลึกถึง 25 เมตร แหล่งรวมสัตว์น้ำยักษ์ระดับบอส!'
  }
];

const FISH_DB = [
  // ================= CENTRAL (16 species, Max 12m) =================
  { id: 'tilapia', name: 'ปลานิล', map: 'central', minDepth: 0.5, maxDepth: 3.5, baits: ['bread', 'worm'], minW: 0.4, maxW: 2.5, lenRatio: 32, strength: 18, basePrice: 28, shape: 'deep', color1: '#64748b', color2: '#cbd5e1', finColor: '#94a3b8', pattern: 'stripes', desc: 'ปลาน้ำจืดยอดนิยมของไทย กินขนมปังและไส้เดือนในระดับน้ำตื้น-กลางน้ำ' },
  { id: 'climbing_perch', name: 'ปลาหมอไทย', map: 'central', minDepth: 0.5, maxDepth: 2.5, baits: ['worm', 'bread'], minW: 0.2, maxW: 0.9, lenRatio: 26, strength: 15, basePrice: 35, shape: 'deep', color1: '#4d7c0f', color2: '#bef264', finColor: '#84cc16', desc: 'ปลาพื้นบ้านตัวเล็กแต่สู้เบ็ดสนุก ชอบอยู่ตามกอหญ้าผิวน้ำ' },
  { id: 'snakeskin_gourami', name: 'ปลาสลิด', map: 'central', minDepth: 0.5, maxDepth: 2.5, baits: ['bread', 'worm'], minW: 0.15, maxW: 0.65, lenRatio: 25, strength: 14, basePrice: 55, shape: 'deep', color1: '#65a30d', color2: '#d9f99d', finColor: '#84cc16', pattern: 'stripes', desc: 'ปลาเศรษฐกิจยอดฮิตแห่งลุ่มน้ำภาคกลาง มีลายขวางเฉียงสวยงาม' },
  { id: 'bronze_featherback', name: 'ปลาฉลาด (ปลาสลาด)', map: 'central', minDepth: 1.5, maxDepth: 6.0, baits: ['worm', 'shrimp', 'livefish'], minW: 0.3, maxW: 1.4, lenRatio: 32, strength: 22, basePrice: 58, shape: 'feather', color1: '#78716c', color2: '#e7e5e4', finColor: '#a8a29e', desc: 'ญาติผู้น้องของปลากราย ตัวแบนสีเงินอมทอง นิยมขูดเนื้อทำทอดมันปลากราย' },
  { id: 'walking_catfish', name: 'ปลาดุกด้าน', map: 'central', minDepth: 2.0, maxDepth: 6.0, baits: ['worm', 'fermented', 'shrimp'], minW: 0.6, maxW: 3.4, lenRatio: 40, strength: 26, basePrice: 34, shape: 'catfish', color1: '#3f3f46', color2: '#a1a1aa', finColor: '#52525b', desc: 'ปลาหนังหากินหน้าดิน ชอบไส้เดือนและเหยื่อหมักกลิ่นแรง' },
  { id: 'snakehead', name: 'ปลาช่อน', map: 'central', minDepth: 0.5, maxDepth: 3.0, baits: ['frog', 'livefish', 'worm', 'shrimp'], minW: 0.8, maxW: 4.8, lenRatio: 48, strength: 36, basePrice: 52, shape: 'long', color1: '#1e293b', color2: '#94a3b8', finColor: '#475569', pattern: 'spots', desc: 'นักล่าแห่งทุ่งนา ชอบซุ่มโจมตีกบยางและลูกปลาใกล้ผิวน้ำ' },
  { id: 'takok_carp', name: 'ปลาตะโกก', map: 'central', minDepth: 3.0, maxDepth: 9.0, baits: ['bread', 'worm', 'fermented'], minW: 0.6, maxW: 3.8, lenRatio: 36, strength: 30, basePrice: 56, shape: 'deep', color1: '#94a3b8', color2: '#f1f5f9', finColor: '#fb923c', desc: 'ปลาเกล็ดน้ำจืดประจำเจ้าพระยา ครีบสีส้มอ่อน อาศัยอยู่ระดับกลางน้ำ' },
  { id: 'pangasius', name: 'ปลาสวาย', map: 'central', minDepth: 3.0, maxDepth: 10.5, baits: ['bread', 'fermented'], minW: 2.0, maxW: 14.5, lenRatio: 52, strength: 52, basePrice: 30, shape: 'shark', color1: '#334155', color2: '#e2e8f0', finColor: '#64748b', desc: 'ปลาแม่น้ำตัวโต แรงดึงสูงมาก กินขนมปังและเหยื่อหมัก' },
  { id: 'black_ear_catfish', name: 'ปลาเทโพ', map: 'central', minDepth: 3.0, maxDepth: 9.0, baits: ['bread', 'fermented', 'worm'], minW: 1.8, maxW: 12.0, lenRatio: 50, strength: 48, basePrice: 42, shape: 'shark', color1: '#0f172a', color2: '#cbd5e1', finColor: '#334155', pattern: 'spots', desc: 'คล้ายปลาสวายแต่มีจุดดำเด่นข้างครีบหู แกงเทโพเป็นอาหารขึ้นชื่อของไทย' },
  { id: 'royal_featherback', name: 'ปลาสะตือ', map: 'central', minDepth: 5.0, maxDepth: 11.0, baits: ['livefish', 'shrimp', 'softlure'], minW: 1.5, maxW: 9.2, lenRatio: 56, strength: 58, basePrice: 95, shape: 'feather', color1: '#334155', color2: '#e2e8f0', finColor: '#475569', pattern: 'spots', desc: 'ปลากรายแม่น้ำขนาดใหญ่ที่หายากกว่าปลากรายทั่วไป ลำตัวสีเงินเงางาม' },
  { id: 'river_catfish', name: 'ปลากดคัง / ปลากด', map: 'central', minDepth: 6.0, maxDepth: 12.0, baits: ['shrimp', 'livefish', 'fermented'], minW: 1.5, maxW: 9.8, lenRatio: 50, strength: 48, basePrice: 68, shape: 'catfish', color1: '#78350f', color2: '#fde68a', finColor: '#d97706', desc: 'ปลาหนังเนื้อดีแห่งลุ่มแม่น้ำ อยู่หน้าดินน้ำลึก ชอบกุ้ง ลูกปลา และเหยื่อหมัก' },
  { id: 'croaker_river', name: 'ปลาม้า', map: 'central', minDepth: 6.0, maxDepth: 12.0, baits: ['shrimp', 'worm'], minW: 1.0, maxW: 6.0, lenRatio: 44, strength: 42, basePrice: 115, shape: 'bass', color1: '#64748b', color2: '#f8fafc', finColor: '#facc15', pattern: 'spots', desc: 'ปลาแม่น้ำชั้นดีเนื้อขาวแน่น ชอบร่องน้ำลึกของเจ้าพระยาและกินกุ้งเป็นหลัก' },
  { id: 'siamese_giant_carp', name: 'ปลากระโห้ไทย (ราชาเจ้าพระยา)', map: 'central', minDepth: 7.0, maxDepth: 12.0, baits: ['bread', 'fermented', 'worm'], minW: 12.0, maxW: 65.0, lenRatio: 60, strength: 114, basePrice: 98, shape: 'deep', color1: '#78350f', color2: '#fde047', finColor: '#b45309', desc: 'ปลาเกล็ดน้ำจืดที่ใหญ่ที่สุดในโลก! เกล็ดใหญ่สีทองอมน้ำตาล เป็นตำนานแห่งเจ้าพระยา' },
  { id: 'chao_phraya_catfish', name: 'ปลาเทพาเจ้าพระยา (โบราณ)', map: 'central', minDepth: 8.0, maxDepth: 12.0, baits: ['fermented', 'livefish', 'shrimp'], minW: 8.0, maxW: 48.0, lenRatio: 62, strength: 108, basePrice: 92, shape: 'shark', color1: '#020617', color2: '#94a3b8', finColor: '#1e293b', desc: 'ราชาปลาหนังโบราณแห่งแม่น้ำเจ้าพระยา พละกำลังดุเดือดมาก' },
  { id: 'softshell_turtle', name: 'ตะพาบน้ำ (หายาก)', map: 'central', minDepth: 9.0, maxDepth: 12.0, baits: ['shrimp', 'livefish', 'worm'], minW: 2.0, maxW: 14.0, lenRatio: 38, strength: 72, basePrice: 165, shape: 'turtle', color1: '#365314', color2: '#a3e635', finColor: '#4d7c0f', desc: 'สัตว์น้ำเลื้อยคลานกระดองนิ่ม ซ่อนตัวอยู่ก้นแม่น้ำลึก ฮุบเหยื่อสดอย่างรวดเร็ว' },
  { id: 'giant_prawn', name: 'กุ้งก้ามกราม (แม่น้ำ)', map: 'central', minDepth: 10.0, maxDepth: 12.0, baits: ['shrimp', 'worm'], minW: 0.15, maxW: 0.85, lenRatio: 30, strength: 26, basePrice: 280, shape: 'prawn', color1: '#0284c7', color2: '#fb923c', finColor: '#1d4ed8', desc: 'กุ้งแม่น้ำก้ามสีฟ้าขนาดยักษ์! อาศัยอยู่พื้นแม่น้ำลึกที่สุดของเจ้าพระยา กินไส้เดือนและเนื้อกุ้ง' },

  // ================= NORTH (15 species, Max 15m) =================
  { id: 'mountain_loach', name: 'ปลาค้อภูเขา', map: 'north', minDepth: 1.0, maxDepth: 5.0, baits: ['worm', 'bread'], minW: 0.08, maxW: 0.4, lenRatio: 22, strength: 20, basePrice: 135, shape: 'long', color1: '#713f12', color2: '#fde68a', finColor: '#a16207', pattern: 'stripes', desc: 'ปลาลำธารขนาดเล็กที่มีลายพาดสวยงาม อาศัยในน้ำเย็นใสสะอาด' },
  { id: 'moonlight_gourami', name: 'ปลากระดี่นาง', map: 'north', minDepth: 0.5, maxDepth: 3.5, baits: ['bread', 'worm'], minW: 0.1, maxW: 0.5, lenRatio: 22, strength: 14, basePrice: 50, shape: 'deep', color1: '#94a3b8', color2: '#f8fafc', finColor: '#bae6fd', desc: 'ปลาตัวแบนสีเงินวาวดุจแสงจันทร์ หากินใกล้ผิวน้ำตามกอไม้น้ำ' },
  { id: 'swamp_eel', name: 'ปลาไหลนา', map: 'north', minDepth: 2.0, maxDepth: 6.0, baits: ['worm', 'shrimp'], minW: 0.3, maxW: 1.6, lenRatio: 65, strength: 28, basePrice: 85, shape: 'eel', color1: '#713f12', color2: '#eab308', finColor: '#854d0e', desc: 'สัตว์น้ำลำตัวยาวลื่น มักซ่อนตัวตามพื้นโคลน ออกล่าไส้เดือนและกุ้ง' },
  { id: 'glass_catfish', name: 'ปลาก้างพระร่วง', map: 'north', minDepth: 2.0, maxDepth: 7.0, baits: ['worm', 'bread'], minW: 0.08, maxW: 0.35, lenRatio: 20, strength: 16, basePrice: 220, shape: 'catfish', color1: 'rgba(186,230,253,0.45)', color2: 'rgba(240,249,255,0.6)', finColor: '#7dd3fc', pattern: 'glass', desc: 'ปลาสวยงามหายาก ลำตัวโปร่งใสจนมองเห็นก้างด้านใน พบได้ในสายน้ำใสภาคเหนือ' },
  { id: 'blue_mahseer', name: 'ปลาพวง', map: 'north', minDepth: 1.5, maxDepth: 8.5, baits: ['bread', 'worm', 'softlure'], minW: 1.0, maxW: 7.5, lenRatio: 44, strength: 54, basePrice: 95, shape: 'bass', color1: '#0369a1', color2: '#bae6fd', finColor: '#0ea5e9', desc: 'ปลาเกล็ดใหญ่สีฟ้าเงินแห่งวังน้ำวนภาคเหนือ ชอบกระแสน้ำไหลแรงและสู้เบ็ดสนุก' },
  { id: 'hampala', name: 'ปลากระสูบขีด', map: 'north', minDepth: 1.0, maxDepth: 9.0, baits: ['softlure', 'frog', 'livefish'], minW: 1.0, maxW: 5.5, lenRatio: 44, strength: 56, basePrice: 88, shape: 'bass', color1: '#4d7c0f', color2: '#fef08a', finColor: '#ef4444', pattern: 'stripes', desc: 'นักล่าแห่งสายน้ำเหนือ หางสีแดงสด ไล่กัดเหยื่อปลายางและกบยาง' },
  { id: 'mahseer', name: 'ปลาเวียน', map: 'north', minDepth: 2.0, maxDepth: 11.0, baits: ['bread', 'worm', 'softlure'], minW: 1.5, maxW: 10.5, lenRatio: 48, strength: 64, basePrice: 105, shape: 'bass', color1: '#15803d', color2: '#fde047', finColor: '#ea580c', desc: 'ปลาน้ำไหลเกล็ดใหญ่สีทองอมเขียว สัญลักษณ์แห่งความอุดมสมบูรณ์ของสายน้ำป่า' },
  { id: 'golden_mahseer', name: 'ปลาพลวงชมพู', map: 'north', minDepth: 3.0, maxDepth: 11.0, baits: ['bread', 'worm', 'softlure'], minW: 1.5, maxW: 12.0, lenRatio: 48, strength: 74, basePrice: 125, shape: 'bass', color1: '#be185d', color2: '#fbcfe8', finColor: '#ec4899', desc: 'ปลาพลวงน้ำตกสีชมพูอมทองสุดหายาก แข็งแกร่งและว่ายทวนน้ำได้ดุดัน' },
  { id: 'broadhead_catfish', name: 'ปลาดุกอุย', map: 'north', minDepth: 4.0, maxDepth: 11.0, baits: ['worm', 'fermented', 'shrimp'], minW: 0.4, maxW: 2.2, lenRatio: 36, strength: 28, basePrice: 75, shape: 'catfish', color1: '#451a03', color2: '#a16207', finColor: '#78350f', desc: 'ปลาดุกพื้นเมืองเนื้อสีเหลืองนุ่ม หายากและราคาสูงกว่าปลาดุกทั่วไป' },
  { id: 'sheatfish', name: 'ปลาเนื้ออ่อน (ปลาแดง)', map: 'north', minDepth: 4.5, maxDepth: 12.0, baits: ['worm', 'shrimp', 'livefish'], minW: 0.4, maxW: 2.4, lenRatio: 36, strength: 30, basePrice: 145, shape: 'catfish', color1: '#fb7185', color2: '#ffe4e6', finColor: '#f43f5e', desc: 'ปลาแม่น้ำไร้เกล็ด เนื้อนุ่มหวานมัน ราคาสูงมาก ชอบกินกุ้งและไส้เดือน' },
  { id: 'pa_khao_man', name: 'ปลาค้าวขาวแม่น้ำปิง', map: 'north', minDepth: 6.0, maxDepth: 14.0, baits: ['livefish', 'shrimp', 'softlure'], minW: 3.0, maxW: 20.0, lenRatio: 62, strength: 82, basePrice: 108, shape: 'catfish', color1: '#e2e8f0', color2: '#ffffff', finColor: '#94a3b8', desc: 'นักล่าแม่น้ำสีเงินวาว แรงกระชากหนักหน่วงในวังน้ำลึก' },
  { id: 'mekong_salmon', name: 'ปลาสะแงะ (แซลมอนน้ำจืด)', map: 'north', minDepth: 7.0, maxDepth: 14.0, baits: ['softlure', 'shrimp', 'livefish'], minW: 1.5, maxW: 8.5, lenRatio: 46, strength: 68, basePrice: 140, shape: 'bass', color1: '#0f766e', color2: '#fecdd3', finColor: '#f43f5e', pattern: 'spots', desc: 'ปลาแม่น้ำเนื้อสีส้มชมพูคล้ายปลาแซลมอน พบได้ยากในร่องน้ำเย็นภาคเหนือ' },
  { id: 'yellow_mystus', name: 'ปลากดเหลือง', map: 'north', minDepth: 6.0, maxDepth: 13.5, baits: ['worm', 'shrimp', 'fermented'], minW: 0.8, maxW: 5.2, lenRatio: 44, strength: 42, basePrice: 82, shape: 'catfish', color1: '#ca8a04', color2: '#fef08a', finColor: '#f59e0b', desc: 'ปลากดลำตัวสีเหลืองทอง อาศัยอยู่ตามร่องน้ำลึกและซอกหินใต้น้ำ' },
  { id: 'redtail_catfish', name: 'ปลากดหลวง (กดหางแดง)', map: 'north', minDepth: 10.0, maxDepth: 15.0, baits: ['shrimp', 'livefish', 'fermented'], minW: 5.0, maxW: 32.0, lenRatio: 58, strength: 92, basePrice: 92, shape: 'catfish', color1: '#27272a', color2: '#cbd5e1', finColor: '#ef4444', desc: 'ปลากดขนาดยักษ์ประจำน้ำลึก ลำตัวสีเข้มตัดกับครีบหางสีแดงเพลิงโดดเด่น' },
  { id: 'giant_pangasius_north', name: 'ปลาบึกวังเหนือ (หายาก)', map: 'north', minDepth: 11.0, maxDepth: 15.0, baits: ['fermented', 'bread'], minW: 18.0, maxW: 95.0, lenRatio: 68, strength: 135, basePrice: 96, shape: 'shark', color1: '#1e293b', color2: '#e2e8f0', finColor: '#475569', desc: 'ปลาบึกขนาดมหึมาที่หลงอาศัยอยู่ในวังน้ำลึกภาคเหนือ สู้เบ็ดสุดโหด!' },

  // ================= WEST (15 species, Max 20m) =================
  { id: 'cobra_snakehead', name: 'ปลาช่อนงูเห่า', map: 'west', minDepth: 0.5, maxDepth: 5.0, baits: ['frog', 'livefish'], minW: 1.5, maxW: 9.5, lenRatio: 52, strength: 72, basePrice: 118, shape: 'long', color1: '#1e293b', color2: '#fb923c', finColor: '#f97316', pattern: 'spots', desc: 'ปลาช่อนป่าหายากสีสวย ลายจุดส้มที่โคนหาง ดุร้ายไม่แพ้ชะโด' },
  { id: 'peacock_bass', name: 'ปลากระพงลายนกยูง', map: 'west', minDepth: 1.0, maxDepth: 8.0, baits: ['frog', 'softlure', 'livefish'], minW: 1.2, maxW: 7.2, lenRatio: 44, strength: 64, basePrice: 132, shape: 'bass', color1: '#65a30d', color2: '#facc15', finColor: '#ea580c', pattern: 'tiger', desc: 'นักล่าต่างถิ่นสีสันฉูดฉาด กระโดดสู้เบ็ดอย่างดุดันตามเขื่อนใหญ่' },
  { id: 'spotted_hampala', name: 'ปลากระสูบจุด', map: 'west', minDepth: 1.0, maxDepth: 8.5, baits: ['softlure', 'frog', 'livefish'], minW: 0.8, maxW: 4.5, lenRatio: 40, strength: 52, basePrice: 90, shape: 'bass', color1: '#3f6212', color2: '#fde047', finColor: '#f97316', pattern: 'spots', desc: 'ปลานักล่าแห่งเขื่อนศรีนครินทร์ มีจุดดำกลางลำตัว ชอบไล่กัดเหยื่อปลอมเป็นฝูง' },
  { id: 'alligator_gar', name: 'ปลาอัลลิเกเตอร์การ์ (จระเข้แม่น้ำ)', map: 'west', minDepth: 2.0, maxDepth: 12.0, baits: ['livefish', 'frog', 'softlure'], minW: 8.0, maxW: 52.0, lenRatio: 66, strength: 118, basePrice: 96, shape: 'sword', color1: '#3f6212', color2: '#d9f99d', finColor: '#365314', pattern: 'spots', desc: 'ปลานักล่าโบราณปากยาวเหมือนจระเข้ เกล็ดแข็งดุจเกราะ แรงกระชากหนักมาก!' },
  { id: 'tinfoil_barb', name: 'ปลาตะเพียนทอง', map: 'west', minDepth: 1.5, maxDepth: 9.0, baits: ['bread', 'worm'], minW: 0.4, maxW: 2.8, lenRatio: 32, strength: 28, basePrice: 68, shape: 'deep', color1: '#d97706', color2: '#fef08a', finColor: '#ef4444', desc: 'ปลาเกล็ดสีเหลืองทองอร่าม ครีบแดงสดใส อยู่อาศัยตามน้ำใสในเขื่อน' },
  { id: 'giant_gourami', name: 'ปลาแรด', map: 'west', minDepth: 1.0, maxDepth: 6.5, baits: ['bread', 'worm', 'fermented'], minW: 1.2, maxW: 6.8, lenRatio: 40, strength: 36, basePrice: 54, shape: 'deep', color1: '#57534e', color2: '#d6d3d1', finColor: '#78716c', desc: 'ปลาน้ำจืดตัวโต เนื้อแน่นอร่อยมาก ชอบกินขนมปังและเหยื่อหมัก' },
  { id: 'marble_goby', name: 'ปลาบู่ทราย', map: 'west', minDepth: 3.0, maxDepth: 10.0, baits: ['shrimp', 'livefish', 'worm'], minW: 0.5, maxW: 3.2, lenRatio: 38, strength: 32, basePrice: 130, shape: 'long', color1: '#78350f', color2: '#fde68a', finColor: '#92400e', pattern: 'spots', desc: 'สุดยอดปลาราคาแพง! ซุ่มอยู่นิ่งๆ บนพื้นทรายใต้น้ำ รอฮุบกุ้งและลูกปลา' },
  { id: 'clown_featherback', name: 'ปลากราย', map: 'west', minDepth: 4.0, maxDepth: 14.0, baits: ['livefish', 'shrimp', 'softlure'], minW: 1.8, maxW: 8.8, lenRatio: 58, strength: 58, basePrice: 78, shape: 'feather', color1: '#475569', color2: '#cbd5e1', finColor: '#64748b', desc: 'ปลาน้ำจืดลายจุดอันเป็นเอกลักษณ์ ล่าลูกปลาและกุ้งในระดับกลางน้ำ' },
  { id: 'royal_knifefish', name: 'ปลาตองลาย', map: 'west', minDepth: 4.5, maxDepth: 14.5, baits: ['livefish', 'shrimp', 'softlure'], minW: 2.0, maxW: 10.0, lenRatio: 60, strength: 64, basePrice: 110, shape: 'feather', color1: '#334155', color2: '#94a3b8', finColor: '#475569', pattern: 'stripes', desc: 'ปลากรายสายพันธุ์หายากแห่งลุ่มน้ำแม่กลอง มีลายพาดเฉียงตลอดลำตัวแทนจุด' },
  { id: 'pacu_giant', name: 'ปลาเปคูยักษ์', map: 'west', minDepth: 5.0, maxDepth: 15.0, baits: ['bread', 'worm', 'fermented'], minW: 3.5, maxW: 22.0, lenRatio: 44, strength: 86, basePrice: 88, shape: 'deep', color1: '#3f3f46', color2: '#fb7185', finColor: '#e11d48', desc: 'ปลาตัวกลมใหญ่ฟันคล้ายคน กำลังขากรรไกรมหาศาล ชอบกินขนมปังและเหยื่อหมัก' },
  { id: 'mrigal_carp', name: 'ปลานวลจันทร์น้ำจืด', map: 'west', minDepth: 5.0, maxDepth: 16.0, baits: ['bread', 'worm', 'fermented'], minW: 2.0, maxW: 13.0, lenRatio: 52, strength: 62, basePrice: 62, shape: 'bass', color1: '#64748b', color2: '#f1f5f9', finColor: '#f59e0b', desc: 'ปลาน้ำจืดลำตัวเพรียวยาว วิ่งสู้เบ็ดได้รวดเร็วมากในอ่างเก็บน้ำลึก' },
  { id: 'arapaima', name: 'ปลาช่อนอเมซอน (ยักษ์อาราไพม่า)', map: 'west', minDepth: 4.0, maxDepth: 17.0, baits: ['livefish', 'softlure', 'frog'], minW: 22.0, maxW: 110.0, lenRatio: 70, strength: 155, basePrice: 105, shape: 'long', color1: '#1e293b', color2: '#ef4444', finColor: '#b91c1c', pattern: 'spots', desc: 'สัตว์ประหลาดน้ำจืดขนาดมหึมา! หางสีแดงเพลิง กระโดดขึ้นฮุบอากาศได้อย่างน่าเกรงขาม' },
  { id: 'smith_barb', name: 'ปลากระมัง', map: 'west', minDepth: 6.0, maxDepth: 18.0, baits: ['bread', 'worm'], minW: 1.2, maxW: 7.5, lenRatio: 40, strength: 52, basePrice: 74, shape: 'deep', color1: '#64748b', color2: '#f8fafc', finColor: '#ef4444', desc: 'ปลาตะเพียนขนาดใหญ่แห่งอ่างเก็บน้ำ ครีบหางสีแดงส้มสวยงาม' },
  { id: 'amazon_redtail', name: 'ปลาเรดเทลยักษ์ (หลุดเขื่อน)', map: 'west', minDepth: 10.0, maxDepth: 20.0, baits: ['livefish', 'shrimp', 'fermented'], minW: 8.0, maxW: 45.0, lenRatio: 58, strength: 128, basePrice: 98, shape: 'catfish', color1: '#18181b', color2: '#f8fafc', finColor: '#dc2626', desc: 'ปลาแค้หางแดงอเมซอนที่เติบโตจนตัวมหึมาในก้นเขื่อนน้ำลึก แรงดึงโหดมาก!' },
  { id: 'dark_catfish', name: 'ปลาคังดำ', map: 'west', minDepth: 12.0, maxDepth: 20.0, baits: ['shrimp', 'livefish', 'fermented'], minW: 4.0, maxW: 24.0, lenRatio: 56, strength: 88, basePrice: 95, shape: 'catfish', color1: '#18181b', color2: '#52525b', finColor: '#27272a', desc: 'ปลาหนังยักษ์สีดำทะมึน อาศัยอยู่ก้นเขื่อนน้ำลึก แรงกระชากหนักหน่วง' },

  // ================= NORTHEAST (15 species, Max 25m) =================
  { id: 'silver_barb', name: 'ปลาตะเพียนขาว', map: 'northeast', minDepth: 1.0, maxDepth: 6.5, baits: ['bread', 'worm'], minW: 0.5, maxW: 3.2, lenRatio: 35, strength: 24, basePrice: 42, shape: 'deep', color1: '#94a3b8', color2: '#f8fafc', finColor: '#f59e0b', desc: 'ปลาเกล็ดสีเงินแวววาว ชอบว่ายเป็นฝูงระดับกลางน้ำ' },
  { id: 'siamese_tigerfish', name: 'ปลาเสือตอ', map: 'northeast', minDepth: 3.0, maxDepth: 11.0, baits: ['shrimp', 'livefish'], minW: 0.8, maxW: 5.5, lenRatio: 38, strength: 52, basePrice: 185, shape: 'deep', color1: '#eab308', color2: '#fef08a', finColor: '#ca8a04', pattern: 'tiger', desc: 'ปลาลายเสือสีเหลืองทองสุดหายาก! เป็นที่ต้องการของนักสะสมมาก กินกุ้งและลูกปลา' },
  { id: 'pa_suea_mekong', name: 'ปลาเสือแม่น้ำโขง', map: 'northeast', minDepth: 4.0, maxDepth: 14.0, baits: ['shrimp', 'livefish', 'softlure'], minW: 1.5, maxW: 9.0, lenRatio: 44, strength: 70, basePrice: 155, shape: 'bass', color1: '#b45309', color2: '#fef08a', finColor: '#f59e0b', pattern: 'tiger', desc: 'นักล่าลายเสือสายพันธุ์แม่น้ำโขง ดุดันและหวงถิ่นมาก' },
  { id: 'mystus_catfish', name: 'ปลาแขยงใบข้าว', map: 'northeast', minDepth: 4.0, maxDepth: 11.0, baits: ['worm', 'fermented', 'shrimp'], minW: 0.2, maxW: 0.9, lenRatio: 26, strength: 22, basePrice: 72, shape: 'catfish', color1: '#ca8a04', color2: '#fef08a', finColor: '#eab308', desc: 'ปลาหนังขนาดเล็กมีเงี่ยงคม หากินเป็นฝูงตามระดับน้ำลึกของแม่น้ำ' },
  { id: 'basa_catfish', name: 'ปลาเผาะ', map: 'northeast', minDepth: 5.0, maxDepth: 15.0, baits: ['bread', 'fermented', 'worm'], minW: 1.5, maxW: 10.5, lenRatio: 48, strength: 50, basePrice: 66, shape: 'shark', color1: '#94a3b8', color2: '#f8fafc', finColor: '#64748b', desc: 'ปลาหนังแห่งลุ่มน้ำโขง เนื้อขาวมันอร่อยมาก ชอบเหยื่อหมักและขนมปัง' },
  { id: 'prom_carp', name: 'ปลาพรม (ปลาพรมหัวเหม็น)', map: 'northeast', minDepth: 6.0, maxDepth: 18.0, baits: ['bread', 'worm', 'fermented'], minW: 3.0, maxW: 25.0, lenRatio: 54, strength: 78, basePrice: 76, shape: 'deep', color1: '#78716c', color2: '#fde68a', finColor: '#d97706', desc: 'ปลาตะเพียนยักษ์แห่งแม่น้ำโขง มีหนวดสั้นๆ และครีบใหญ่ สู้เบ็ดได้ดุเดือด' },
  { id: 'wallago', name: 'ปลาเค้าขาว', map: 'northeast', minDepth: 6.0, maxDepth: 16.0, baits: ['livefish', 'shrimp', 'softlure'], minW: 2.5, maxW: 22.0, lenRatio: 64, strength: 74, basePrice: 74, shape: 'catfish', color1: '#cbd5e1', color2: '#f8fafc', finColor: '#94a3b8', desc: 'นักล่าปากกว้างแห่งแม่น้ำลึก กระชากเหยื่ออย่างรุนแรงยามติดเบ็ด!' },
  { id: 'dragon_catfish', name: 'ปลาเค้าดำ', map: 'northeast', minDepth: 9.0, maxDepth: 22.0, baits: ['livefish', 'shrimp', 'fermented'], minW: 4.0, maxW: 32.0, lenRatio: 64, strength: 96, basePrice: 98, shape: 'catfish', color1: '#18181b', color2: '#64748b', finColor: '#0f172a', desc: 'ปลาเค้าสีดำสนิทแห่งวังน้ำวนลึกแม่น้ำโขง ดุร้ายกว่าปลาเค้าขาวมาก' },
  { id: 'golden_carp', name: 'ปลายี่สกไทย', map: 'northeast', minDepth: 8.0, maxDepth: 20.0, baits: ['bread', 'worm', 'fermented'], minW: 4.0, maxW: 22.0, lenRatio: 56, strength: 80, basePrice: 90, shape: 'deep', color1: '#b45309', color2: '#fde047', finColor: '#dc2626', pattern: 'stripes', desc: 'ปลาไทยเกล็ดสีทองสวยงาม หากินระดับน้ำลึก ชอบเหยื่อหมักและขนมปัง' },
  { id: 'julien_carp', name: 'ปลายี่สกทองแม่น้ำโขง', map: 'northeast', minDepth: 10.0, maxDepth: 24.0, baits: ['bread', 'fermented', 'worm'], minW: 8.0, maxW: 42.0, lenRatio: 58, strength: 105, basePrice: 110, shape: 'deep', color1: '#92400e', color2: '#fef08a', finColor: '#ea580c', pattern: 'stripes', desc: 'ปลายี่สกยักษ์ดั้งเดิมแห่งโขง เกล็ดสีทองสุกปลั่งและกำลังว่ายน้ำมหาศาล' },
  { id: 'thepa_catfish', name: 'ปลาเทพา', map: 'northeast', minDepth: 12.0, maxDepth: 24.0, baits: ['fermented', 'livefish', 'bread'], minW: 8.0, maxW: 45.0, lenRatio: 62, strength: 102, basePrice: 82, shape: 'shark', color1: '#0f172a', color2: '#94a3b8', finColor: '#475569', desc: 'ปลาหนังยักษ์ครีบกระโดงสูงสง่างาม หายากมากในระดับน้ำลึก' },
  { id: 'giant_eel_mekong', name: 'ปลาไหลยักษ์แม่น้ำโขง', map: 'northeast', minDepth: 14.0, maxDepth: 25.0, baits: ['livefish', 'shrimp', 'fermented'], minW: 4.0, maxW: 28.0, lenRatio: 72, strength: 112, basePrice: 115, shape: 'eel', color1: '#1e293b', color2: '#94a3b8', finColor: '#334155', desc: 'อสรพิษน้ำลึกแห่งแม่น้ำโขง มุดซอกหินใต้น้ำและดึงสู้เบ็ดอย่างเหนียวแน่น' },
  { id: 'goonch_catfish', name: 'ปลาแค้ (ยักษ์แม่น้ำโขง)', map: 'northeast', minDepth: 14.0, maxDepth: 25.0, baits: ['livefish', 'shrimp', 'fermented'], minW: 10.0, maxW: 60.0, lenRatio: 65, strength: 115, basePrice: 96, shape: 'catfish', color1: '#78350f', color2: '#d6d3d1', finColor: '#451a03', pattern: 'tiger', desc: 'อสูรใต้น้ำลึกแห่งแม่น้ำโขง มีฟันคมและลายพาดลำตัว ดึงสู้เบ็ดโหดระดับตำนาน!' },
  { id: 'mekong_catfish', name: 'ปลาบึก (ตำนาน)', map: 'northeast', minDepth: 14.0, maxDepth: 25.0, baits: ['fermented', 'bread'], minW: 15.0, maxW: 88.0, lenRatio: 68, strength: 125, basePrice: 88, shape: 'shark', color1: '#1e293b', color2: '#cbd5e1', finColor: '#334155', desc: 'ราชาปลาน้ำจืดขนาดยักษ์แห่งลุ่มน้ำโขง อาศัยอยู่หน้าดินน้ำลึกที่สุด!' },
  { id: 'mekong_stingray', name: 'ปลากระเบนราหูแม่น้ำโขง (ตำนาน)', map: 'northeast', minDepth: 16.0, maxDepth: 25.0, baits: ['livefish', 'shrimp'], minW: 30.0, maxW: 160.0, lenRatio: 52, strength: 175, basePrice: 95, shape: 'ray', color1: '#292524', color2: '#f5f5f4', finColor: '#1c1917', desc: 'จ้าวอสูรยักษ์แห่งก้นแม่น้ำโขง ดูดพื้นโคลนแน่นราวหินผา ต้องใช้ของขั้นเทพเท่านั้นจึงจะงัดขึ้นได้!' },

  // ================= EAST (14 species, Max 15m) =================
  { id: 'threadfin', name: 'ปลากุเลา', map: 'east', minDepth: 1.5, maxDepth: 8.0, baits: ['shrimp', 'softlure', 'livefish'], minW: 1.2, maxW: 7.5, lenRatio: 46, strength: 54, basePrice: 95, shape: 'bass', color1: '#0284c7', color2: '#e0f2fe', finColor: '#facc15', desc: 'ปลาเนื้อหวานราคาแพง มีหนวดเส้นเล็กๆ ใต้ครีบ ชอบน้ำกร่อยกลางน้ำ' },
  { id: 'barracuda', name: 'ปลาสาก (น้ำดอกไม้)', map: 'east', minDepth: 1.5, maxDepth: 8.5, baits: ['livefish', 'softlure', 'frog'], minW: 1.5, maxW: 11.0, lenRatio: 66, strength: 62, basePrice: 78, shape: 'long', color1: '#334155', color2: '#e2e8f0', finColor: '#64748b', pattern: 'stripes', desc: 'เพชฌฆาตลำตัวยาวฟันคมกริบ พุ่งเข้าชาร์จเหยื่อปลอมและลูกปลาด้วยความเร็วสูง' },
  { id: 'spanish_mackerel', name: 'ปลาอินทรี', map: 'east', minDepth: 2.0, maxDepth: 10.0, baits: ['livefish', 'softlure'], minW: 2.5, maxW: 16.0, lenRatio: 64, strength: 76, basePrice: 110, shape: 'long', color1: '#0369a1', color2: '#e0f2fe', finColor: '#1e3a8a', pattern: 'stripes', desc: 'นักล่าความเร็วสูงแห่งอ่าวไทย กระชากสายวิ่งยาวไม่หยุดเมื่อกินลูกปลาหรือปลายาง' },
  { id: 'king_mackerel', name: 'ปลาอินทรีบัง (ยักษ์อ่าวไทย)', map: 'east', minDepth: 4.0, maxDepth: 14.0, baits: ['livefish', 'softlure'], minW: 6.0, maxW: 34.0, lenRatio: 68, strength: 110, basePrice: 120, shape: 'long', color1: '#0c4a6e', color2: '#bae6fd', finColor: '#0284c7', pattern: 'stripes', desc: 'จ้าวความเร็วแห่งท้องทะเลตะวันออก พุ่งลากสายแรงจนรอกไหม้!' },
  { id: 'barramundi', name: 'ปลากระพงขาว', map: 'east', minDepth: 2.0, maxDepth: 11.0, baits: ['shrimp', 'livefish', 'softlure'], minW: 1.5, maxW: 12.5, lenRatio: 52, strength: 60, basePrice: 78, shape: 'bass', color1: '#64748b', color2: '#f1f5f9', finColor: '#94a3b8', desc: 'ยอดนักสู้ปากอ่าว! มักกัดเหยื่อกุ้ง ลูกปลา และเหยื่อปลายางอย่างดุดัน' },
  { id: 'golden_pompano', name: 'ปลาจะละเม็ดทอง', map: 'east', minDepth: 3.0, maxDepth: 12.0, baits: ['shrimp', 'worm'], minW: 0.8, maxW: 5.5, lenRatio: 36, strength: 58, basePrice: 155, shape: 'deep', color1: '#ca8a04', color2: '#fef08a', finColor: '#facc15', desc: 'ปลาทะเลทรงจานสีเหลืองทอง เนื้อนุ่มหวานมัน ราคาแพงลิ่ว' },
  { id: 'mirror_trevally', name: 'ปลาโฉมงาม', map: 'east', minDepth: 3.0, maxDepth: 11.0, baits: ['shrimp', 'softlure', 'livefish'], minW: 1.5, maxW: 9.0, lenRatio: 42, strength: 64, basePrice: 102, shape: 'deep', color1: '#94a3b8', color2: '#ffffff', finColor: '#38bdf8', desc: 'ปลาทะเลลำตัวแบนสีเงินวาวดุจกระจก มีครีบเส้นยาวย้อยสวยงาม' },
  { id: 'russell_snapper', name: 'ปลาข้างปาน', map: 'east', minDepth: 3.0, maxDepth: 10.0, baits: ['shrimp', 'worm'], minW: 0.4, maxW: 2.4, lenRatio: 32, strength: 30, basePrice: 82, shape: 'bass', color1: '#d97706', color2: '#fef08a', finColor: '#f59e0b', pattern: 'spots', desc: 'ปลาปากอ่าวลายเหลืองมีจุดดำข้างลำตัว หากินเป็นฝูงและชอบกุ้งสด' },
  { id: 'mangrove_jack', name: 'ปลากะพงข้างลาย', map: 'east', minDepth: 4.0, maxDepth: 13.0, baits: ['shrimp', 'livefish', 'softlure'], minW: 1.5, maxW: 11.0, lenRatio: 46, strength: 76, basePrice: 112, shape: 'bass', color1: '#7f1d1d', color2: '#fda4af', finColor: '#b91c1c', pattern: 'stripes', desc: 'นักล่าประจำตอไม้ป่าชายเลน กัดเหยื่อหนักหน่วงและมุดเก่งมาก' },
  { id: 'red_snapper', name: 'ปลากะพงแดง (อังเกย)', map: 'east', minDepth: 4.0, maxDepth: 13.0, baits: ['shrimp', 'livefish', 'softlure'], minW: 1.2, maxW: 10.0, lenRatio: 46, strength: 62, basePrice: 115, shape: 'bass', color1: '#991b1b', color2: '#fca5a5', finColor: '#dc2626', desc: 'ปลากะพงสีแดงเพลิงรสชาติเยี่ยม อาศัยตามป่าโกงกางและแนวหินชายฝั่ง' },
  { id: 'silver_grunt', name: 'ปลาอีคุด', map: 'east', minDepth: 5.0, maxDepth: 13.0, baits: ['shrimp', 'worm'], minW: 0.6, maxW: 3.8, lenRatio: 36, strength: 38, basePrice: 88, shape: 'deep', color1: '#94a3b8', color2: '#f1f5f9', finColor: '#fde047', desc: 'ปลาน้ำกร่อยเนื้อขาวหวาน นิยมกินกุ้งและไส้เดือนในระดับกลาง-ลึก' },
  { id: 'sea_catfish', name: 'ปลาดุกทะเล', map: 'east', minDepth: 9.0, maxDepth: 15.0, baits: ['shrimp', 'worm', 'fermented'], minW: 0.8, maxW: 5.5, lenRatio: 46, strength: 44, basePrice: 66, shape: 'catfish', color1: '#1e1b4b', color2: '#cbd5e1', finColor: '#4338ca', pattern: 'stripes', desc: 'ปลาหนังน้ำกร่อย-น้ำเค็ม มีลายพาดตามยาวลำตัว อาศัยตามหน้าดิน' },
  { id: 'mantis_shrimp', name: 'กั้งตั๊กแตนเจ็ดสี (หายาก)', map: 'east', minDepth: 10.0, maxDepth: 15.0, baits: ['shrimp', 'worm'], minW: 0.25, maxW: 1.2, lenRatio: 28, strength: 46, basePrice: 270, shape: 'prawn', color1: '#059669', color2: '#f472b6', finColor: '#f59e0b', desc: 'กั้งทะเลสีสันสดใสระดับเจ็ดสี หมัดต่อยรุนแรง ซ่อนตามรูพื้นทรายน้ำลึก' },
  { id: 'mud_crab', name: 'ปูทะเล (ปูดำ)', map: 'east', minDepth: 11.0, maxDepth: 15.0, baits: ['shrimp', 'livefish', 'fermented'], minW: 0.4, maxW: 2.2, lenRatio: 22, strength: 34, basePrice: 230, shape: 'crab', color1: '#14532d', color2: '#3f6212', finColor: '#78350f', desc: 'ปูทะเลก้ามโตแห่งป่าชายเลนภาคตะวันออก ชอบเดินหากินเหยื่อสดตามพื้นดินโคลนน้ำลึก' },

  // ================= SOUTH (15 species, Max 25m) =================
  { id: 'giant_snakehead', name: 'ปลาชะโด', map: 'south', minDepth: 0.5, maxDepth: 6.0, baits: ['frog', 'livefish'], minW: 3.0, maxW: 18.0, lenRatio: 55, strength: 82, basePrice: 95, shape: 'long', color1: '#0f172a', color2: '#38bdf8', finColor: '#1e293b', pattern: 'stripes', desc: 'เพชฌฆาตผิวน้ำขนาดมหึมา ดุดันมาก ต้องใช้กบยางหรือลูกปลาล่อใกล้ผิวน้ำ' },
  { id: 'queenfish', name: 'ปลาสีเสียด', map: 'south', minDepth: 1.5, maxDepth: 9.0, baits: ['softlure', 'livefish', 'shrimp'], minW: 1.2, maxW: 8.5, lenRatio: 54, strength: 60, basePrice: 76, shape: 'long', color1: '#0284c7', color2: '#f8fafc', finColor: '#64748b', pattern: 'spots', desc: 'ปลาทะเลเรียวยาวมีจุดเรียงข้างลำตัว ชอบกระโดดเหนือผิวน้ำเวลาติดเบ็ด' },
  { id: 'sailfish', name: 'ปลากระโทงแทง (เจ้าแห่งความเร็ว)', map: 'south', minDepth: 2.0, maxDepth: 15.0, baits: ['livefish', 'softlure'], minW: 12.0, maxW: 75.0, lenRatio: 70, strength: 150, basePrice: 118, shape: 'sword', color1: '#1d4ed8', color2: '#e0f2fe', finColor: '#38bdf8', pattern: 'stripes', desc: 'ปลากระโดงสูงสง่าและว่ายเร็วที่สุดในมหาสมุทร! กระโดดสะบัดเหนือน้ำบ่อยมาก' },
  { id: 'cobia', name: 'ปลาช่อนทะเล', map: 'south', minDepth: 3.0, maxDepth: 13.0, baits: ['livefish', 'softlure', 'shrimp'], minW: 3.0, maxW: 26.0, lenRatio: 64, strength: 84, basePrice: 82, shape: 'shark', color1: '#27272a', color2: '#d4d4d8', finColor: '#3f3f46', desc: 'นักล่ากำลังมหาศาลแห่งทะเลใต้ ชอบไล่ฮุบลูกปลาและเหยื่อปลายาง' },
  { id: 'batfish', name: 'ปลาหูช้าง', map: 'south', minDepth: 4.0, maxDepth: 14.0, baits: ['shrimp', 'bread'], minW: 0.8, maxW: 4.5, lenRatio: 32, strength: 42, basePrice: 98, shape: 'deep', color1: '#a8a29e', color2: '#f5f5f4', finColor: '#292524', pattern: 'tiger', desc: 'ปลาแนวปะการังทรงสูงสง่า มีแถบดำพาดหัวและลำตัว ชอบกินกุ้งและขนมปัง' },
  { id: 'giant_trevally', name: 'ปลากะมงพร้าว (GT)', map: 'south', minDepth: 4.0, maxDepth: 16.0, baits: ['softlure', 'frog', 'livefish'], minW: 4.0, maxW: 35.0, lenRatio: 58, strength: 98, basePrice: 92, shape: 'deep', color1: '#475569', color2: '#e2e8f0', finColor: '#1e293b', desc: 'นักสู้ระดับโลกของนักตกปลาทะเล! พละกำลังมหาศาล วิ่งลากสายหนักหน่วง' },
  { id: 'painted_sweetlips', name: 'ปลาสร้อยนกเขา', map: 'south', minDepth: 6.0, maxDepth: 16.0, baits: ['shrimp', 'worm'], minW: 1.0, maxW: 6.5, lenRatio: 42, strength: 48, basePrice: 105, shape: 'deep', color1: '#64748b', color2: '#fef08a', finColor: '#eab308', pattern: 'spots', desc: 'ปลาแนวหินสีสวยมีลายจุดทั่วตัว เนื้ออร่อยและชอบกินกุ้งเป็นพิเศษ' },
  { id: 'grouper', name: 'ปลาเก๋า', map: 'south', minDepth: 8.0, maxDepth: 18.0, baits: ['shrimp', 'livefish', 'softlure'], minW: 2.0, maxW: 16.0, lenRatio: 45, strength: 70, basePrice: 96, shape: 'deep', color1: '#7c2d12', color2: '#fdba74', finColor: '#9a3412', pattern: 'spots', desc: 'จ้าวซอกหินหน้าดินน้ำลึก แรงกระชากหนักหน่วงเมื่อติดเบ็ด' },
  { id: 'blacktip_shark', name: 'ปลาฉลามครีบดำ', map: 'south', minDepth: 8.0, maxDepth: 22.0, baits: ['livefish', 'shrimp'], minW: 10.0, maxW: 65.0, lenRatio: 64, strength: 145, basePrice: 112, shape: 'shark', color1: '#475569', color2: '#f8fafc', finColor: '#0f172a', desc: 'ฉลามแนวปะการังปลายครีบสีดำ ดุดัน รวดเร็ว และกระชากสายต่อเนื่อง' },
  { id: 'dogtooth_tuna', name: 'ปลาทูน่าฟันหมา', map: 'south', minDepth: 10.0, maxDepth: 25.0, baits: ['livefish', 'softlure'], minW: 15.0, maxW: 92.0, lenRatio: 64, strength: 168, basePrice: 125, shape: 'bass', color1: '#1e3a8a', color2: '#cbd5e1', finColor: '#facc15', desc: 'นักล่าความลึกฟันคมกริบ ว่ายดิ่งลงสู่ก้นทะเลด้วยพลังดุจรถถัง!' },
  { id: 'stingray', name: 'ปลากระเบนเจ้าพระยา', map: 'south', minDepth: 12.0, maxDepth: 22.0, baits: ['livefish', 'shrimp'], minW: 8.0, maxW: 38.0, lenRatio: 42, strength: 94, basePrice: 70, shape: 'ray', color1: '#57534e', color2: '#e7e5e4', finColor: '#44403c', desc: 'ยักษ์ใหญ่พื้นทรายใต้น้ำ ลักษณะแบนราบ ต้องใช้สายเอ็นที่แข็งแกร่งมากจึงจะดึงขึ้นได้' },
  { id: 'napoleon_wrasse', name: 'ปลานกขุนทองหัวโหนก (หายาก)', map: 'south', minDepth: 12.0, maxDepth: 24.0, baits: ['shrimp', 'livefish'], minW: 12.0, maxW: 80.0, lenRatio: 54, strength: 132, basePrice: 145, shape: 'deep', color1: '#0d9488', color2: '#a3e635', finColor: '#0284c7', pattern: 'stripes', desc: 'ปลานกแก้วหัวโหนกสีเขียวมรกตสุดสง่างาม หายากมากตามหน้าผาหินใต้น้ำ' },
  { id: 'bamboo_shark', name: 'ปลาฉลามหิน (ฉลามกบ)', map: 'south', minDepth: 14.0, maxDepth: 24.0, baits: ['livefish', 'shrimp'], minW: 3.0, maxW: 15.0, lenRatio: 56, strength: 88, basePrice: 112, shape: 'shark', color1: '#78350f', color2: '#fde68a', finColor: '#92400e', pattern: 'tiger', desc: 'ฉลามขนาดกลางลายพาดอาศัยตามพื้นทรายน้ำลึก ออกล่ากุ้งและปลาเล็ก' },
  { id: 'giant_grouper', name: 'ปลาหมอทะเล (หายาก)', map: 'south', minDepth: 16.0, maxDepth: 25.0, baits: ['livefish', 'shrimp'], minW: 12.0, maxW: 68.0, lenRatio: 52, strength: 118, basePrice: 94, shape: 'deep', color1: '#451a03', color2: '#f59e0b', finColor: '#78350f', pattern: 'spots', desc: 'ราชาแนวหินน้ำลึกขนาดมหึมา พละกำลังมหาศาล ใครดึงขึ้นมาได้ถือเป็นเซียนตัวจริง!' },
  { id: 'oarfish', name: 'พญานาคริบบิ้น (Oarfish ในตำนาน)', map: 'south', minDepth: 18.0, maxDepth: 25.0, baits: ['shrimp', 'livefish', 'softlure'], minW: 25.0, maxW: 140.0, lenRatio: 76, strength: 190, basePrice: 140, shape: 'eel', color1: '#cbd5e1', color2: '#ffffff', finColor: '#ef4444', pattern: 'stripes', desc: 'สัตว์ประหลาดแห่งห้วงน้ำลึก! ลำตัวยาวสีเงินวาว ครีบหงอนสีแดงเพลิง ถือเป็นบอสสุดยอดของทะเลใต้!' }
];

const UPGRADE_TABLES = {
  rod: [
    { lv: 1, name: 'คันไม้ไผ่',        power: 1.0, cost: 0,    desc: 'คันเริ่มต้น ควบคุมสายระดับพื้นฐาน' },
    { lv: 2, name: 'คันไฟเบอร์กลาส',   power: 1.3, cost: 180,  desc: 'ยืดหยุ่นดีขึ้น ลดแรงกระชาก 25%' },
    { lv: 3, name: 'คันกราไฟต์โปร',    power: 1.7, cost: 520,  desc: 'ควบคุมปลาใหญ่ได้ดี ลดแรงตึงสายมาก' },
    { lv: 4, name: 'คันคาร์บอนเทพ',    power: 2.2, cost: 1300, desc: 'สุดยอดคันเบ็ด รองรับปลายักษ์ระดับตำนาน' },
    { lv: 5, name: 'คันเซียนราชันย์',   power: 2.9, cost: 2800, desc: 'คันเบ็ดระดับมาสเตอร์ ฟื้นฟูแรงตึงไวมาก' }
  ],
  reel: [
    { lv: 1, name: 'รอกกระปุกธรรมดา',  speed: 4.2, cost: 0,    desc: 'ม้วนสายความเร็วปกติ' },
    { lv: 2, name: 'รอกสปินนิ่ง M',     speed: 5.8, cost: 160,  desc: 'ม้วนสายเร็วขึ้น 35%' },
    { lv: 3, name: 'รอกลูกปืนคู่',      speed: 7.6, cost: 480,  desc: 'ลื่นไหล ดึงปลาสู้เบ็ดได้รวดเร็ว' },
    { lv: 4, name: 'รอกเบทคาสติ้งโปร',  speed: 9.8, cost: 1200, desc: 'กำลังม้วนสูงมาก สู้ปลาใหญ่สบาย' },
    { lv: 5, name: 'รอกไฟฟ้าไฮเทค',    speed: 13.0,cost: 2600, desc: 'ม้วนสายความเร็วสูงสุด!' }
  ],
  line: [
    { lv: 1, name: 'สายเอ็น 6 กก.',       maxLoad: 28,  labelKg: 6,   cost: 0,    desc: 'ทนแรงดึงได้แค่ปลาเล็ก-กลาง' },
    { lv: 2, name: 'สายเอ็น 12 กก.',      maxLoad: 48,  labelKg: 12,  cost: 170,  desc: 'ทนทานขึ้น ตกปลากด ปลากระพงได้' },
    { lv: 3, name: 'สายPE ถัก 25 กก.',     maxLoad: 74,  labelKg: 25,  cost: 500,  desc: 'เหนียวพิเศษ สู้ปลาสวาย ปลาเก๋าได้' },
    { lv: 4, name: 'สายPE ถัก 50 กก.',     maxLoad: 105, labelKg: 50,  cost: 1250, desc: 'สายระดับนักล่า สู้ชะโด กระเบนได้' },
    { lv: 5, name: 'สายไทเทเนียม 100 กก.', maxLoad: 145, labelKg: 100, cost: 2700, desc: 'สุดยอดความเหนียว พิชิตปลาบึกยักษ์!' }
  ]
};

const BOATS = [
  { lv: 0, name: 'แพไม้ไผ่ริมตลิ่ง',  cost: 0,      reqLv: 1,  priceBonus: 0,    expBonus: 0,    distRed: 0,    apexBonus: 0,    desc: 'จุดเริ่มต้นริมฝั่ง ไม่มีโบนัสเพิ่มเติม' },
  { lv: 1, name: 'เรือหางยาวพื้นบ้าน', cost: 2500,   reqLv: 3,  priceBonus: 0.10, expBonus: 0.05, distRed: 0.05, apexBonus: 0.02, desc: 'ขายปลาแพงขึ้น +10%, EXP +5%, ลดระยะดึง 5%' },
  { lv: 2, name: 'เรือสปีดโบ๊ทนักล่า', cost: 8500,   reqLv: 6,  priceBonus: 0.20, expBonus: 0.12, distRed: 0.10, apexBonus: 0.05, desc: 'ขายปลาแพงขึ้น +20%, EXP +12%, ลดระยะดึง 10%' },
  { lv: 3, name: 'เรือยอชต์เซียนเบ็ด', cost: 24000,  reqLv: 10, priceBonus: 0.35, expBonus: 0.20, distRed: 0.15, apexBonus: 0.10, desc: 'ขายปลาแพงขึ้น +35%, EXP +20%, เพิ่มโอกาสเจอจ้าวถิ่น +10%' },
  { lv: 4, name: 'เรือสำเภาทองคำตำนาน',cost: 65000,  reqLv: 15, priceBonus: 0.55, expBonus: 0.35, distRed: 0.20, apexBonus: 0.15, desc: 'ขายปลา +55%, EXP +35%, จ้าวถิ่น +15%, ลดระยะ 20%' },
  { lv: 5, name: 'เรือดำน้ำสำรวจสมุทร',cost: 180000, reqLv: 18, priceBonus: 0.75, expBonus: 0.50, distRed: 0.25, apexBonus: 0.22, desc: 'ขายปลา +75%, EXP +50%, จ้าวถิ่น +22%, ลดระยะ 25%' },
  { lv: 6, name: 'เรือมังกรจักรพรรดิ',  cost: 500000, reqLv: 24, priceBonus: 1.00, expBonus: 0.75, distRed: 0.30, apexBonus: 0.30, desc: 'เรือสูงสุดในตำนาน! ขายปลา x2, EXP +75%, จ้าวถิ่น +30%' }
];

const CONSUMABLES = [
  { id: 'chum',        name: 'หัวเชื้ออ่อยจ้าวถิ่น',     price: 380,  charges: 5, icon: '🧪', desc: 'ใช้ได้ 5 ตัว: เพิ่มโอกาสเจอ 👑 จ้าวถิ่น +45% และเพิ่มน้ำหนักปลา +20%' },
  { id: 'tonic',       name: 'น้ำยาเซียนเบ็ด (ทองคำ)',   price: 480,  charges: 5, icon: '✨', desc: 'ใช้ได้ 5 ตัว: ขายปลาได้เงิน +40% และได้รับ EXP +40%' },
  { id: 'shockLeader', name: 'สายลีดเดอร์กันขาด',       price: 320,  charges: 1, icon: '🛡️', desc: 'ป้องกันสายเอ็นขาดอัตโนมัติ 1 ครั้ง (ทั้งตอนแรงตึงเต็ม 100% หรือพลาดตอนปลากระโดด!)' },
  { id: 'masterElixir',name: 'ยาชูกำลังเซียน (10 ตัว)',  price: 4500, charges: 10,icon: '🔥', desc: 'ใช้ได้ 10 ตัว: น้ำหนักปลา +35% และเพิ่มโอกาสเกิด ✨ ปลาทมิฬ/ตำนาน (Mythic)!' }
];

const SKILLS = [
  { id: 'focus',     name: 'สมาธิเซียน (อ่านจังหวะโดด)', icon: '🧘', maxLv: 5, baseCost: 8000,  mult: 2.15, desc: 'เพิ่มเวลาแจ้งเตือนก่อนปลาโดด +0.15 วินาที/ขั้น' },
  { id: 'hawk',      name: 'สายตาเหยี่ยว (ดึงดูดยักษ์)',   icon: '🦅', maxLv: 5, baseCost: 10000, mult: 2.20, desc: 'เพิ่มน้ำหนักปลา +6% และโอกาสเจอ Mythic +2%/ขั้น' },
  { id: 'arm',       name: 'แรงแขนเหล็ก (ม้วนสายไว)',     icon: '💪', maxLv: 5, baseCost: 12000, mult: 2.20, desc: 'เพิ่มความเร็วการม้วนสายทั้งหมด +10%/ขั้น' },
  { id: 'endurance', name: 'ความอึดสายเอ็น (ผ่อนแรง)',    icon: '⚡', maxLv: 5, baseCost: 15000, mult: 2.25, desc: 'ลดแรงตึงสายตอนปลาสะบัด -6%/ขั้น' }
];

const DIFFICULTIES = [
  { id: 0, label: '🌊 โหมด: ปกติ',        reqLv: 1,  strMult: 1.00, rewardMult: 1.0, jumpPenalty: 0,    jumpRate: 1.00, fatigueMult: 1.00, apexAdd: 0,    mythicAdd: 0 },
  { id: 1, label: '💀 โหมด: อสูรตำนาน',   reqLv: 3,  strMult: 1.55, rewardMult: 2.0, jumpPenalty: 0.12, jumpRate: 0.78, fatigueMult: 0.85, apexAdd: 0.45, mythicAdd: 0.06 },
  { id: 2, label: '👑 โหมด: จ้าวถิ่น',     reqLv: 7,  strMult: 2.15, rewardMult: 3.5, jumpPenalty: 0.22, jumpRate: 0.65, fatigueMult: 0.70, apexAdd: 0.75, mythicAdd: 0.15 },
  { id: 3, label: '🔥 โหมด: นรกใต้สมุทร', reqLv: 12, strMult: 3.15, rewardMult: 6.0, jumpPenalty: 0.35, jumpRate: 0.50, fatigueMult: 0.55, apexAdd: 0.92, mythicAdd: 0.28 }
];