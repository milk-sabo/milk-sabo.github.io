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
  hero_knight: {
    pal: { 'K':'#14111c','R':'#ef4444','H':'#cbd5e1','h':'#64748b','D':'#334155','B':'#38bdf8','b':'#0284c7','G':'#facc15' },
    grid: [
      "......KRRK......",".....KRRRRK.....","....KKHHHHKK....","...KHHHHHHHHK...",
      "...KHHDDDDHHK...","...KHHKBBKHHK...","....KKHHHHKK....","..KKbbHHHHbbKK..",
      ".KbbHHbGGbHHbbK.",".KbKbbGGGGbbKbK.","..KKbbbbbbbbKK..","....KGGbbGGK....",
      "....KHHKKHHK....","....Khh..hhK....","....KKK..KKK....","................"
    ]
  },
  hero_berserker: {
    pal: { 'K':'#14111c','W':'#f1f5f9','R':'#dc2626','S':'#f4b897','s':'#d98a6c','F':'#78350f','f':'#a16207','A':'#475569' },
    grid: [
      ".KK..........KK.",".KWK..KKKK..KWK.","..KWKKAAAAKKWK..","...KAAAAAAAAK...",
      "...KSRSSSSRSK...","....KSSSSSSK....","....KRRRRRRK....","..KKFFSSSSFFKK..",
      ".KffFKSSSSKFffK.",".KSS.KssSsK.SSK.","..KK.KRRRRK.KK..","....KRRRRRRK....",
      "....KFFKKFFK....","....KSS..SSK....","....KKK..KKK....","................"
    ]
  },
  hero_sniper: {
    pal: { 'K':'#14111c','G':'#15803d','g':'#22c55e','Y':'#f59e0b','y':'#fde047','S':'#ffccaa','B':'#78350f','b':'#451a03' },
    grid: [
      "......KKKK......","....KKGGGGKK....","..KKGGGGGGGGKK..","....KGGGGGGK....",
      "....KSSKKSSK....","....KSKYyKSK....",".....KSSSSK.....","...KKGGGGGGKK...",
      "..KggGGBBGGggK..","..KgKGGBBGGKgK..","...KKGBYYBGKK...","....KbbbbbbK....",
      "....KBBKKBBK....","....Kbb..bbK....","....KKK..KKK....","................"
    ]
  },
  hero_assassin: {
    pal: { 'K':'#09090b','D':'#1e1b4b','d':'#312e81','P':'#9333ea','p':'#c084fc','S':'#ffccaa','R':'#f43f5e','G':'#64748b' },
    grid: [
      ".....KKKKKK.....","....KDDDDDDK....","...KDDDDDDDDK...","...KDDSSSSDDK...",
      "...KDKRKKRKDK...","....KPPPPPPK....","....KppPPppK....","..KKDDDDDDDDKK..",
      ".KPPDDDDDDDDKPK.",".KpKDDGGGGDDKpK.","...KKPPPPPPKK...","....KDDDDDDK....",
      "....KDDKKDDK....","....Kdd..ddK....","....KKK..KKK....","................"
    ]
  },
  hero_mage: {
    pal: { 'K':'#0f0a1e','B':'#1d4ed8','b':'#3b82f6','C':'#38bdf8','Y':'#facc15','S':'#ffccaa','P':'#7e22ce' },
    grid: [
      ".......KK.......","......KBBK......",".....KBBBBK.....","....KBBYYBBK....",
      "..KKBBBBBBBBKK..","....KSSSSSSK....","....KCKSSKCK....","...KKbbbbbbKK...",
      "..KCCbbYYbbCCK..","..KCKbbCCbbKCK..","...KKbbbbbbKK...","....KBBBBBBK....",
      "....KBBPPBBK....","....KBBBBBBK....","....KKKKKKKK....","................"
    ]
  },
  hero_necromancer: {
    pal: { 'K':'#09090b','D':'#1f2937','G':'#84cc16','g':'#bef264','W':'#e2e8f0','P':'#4c1d95' },
    grid: [
      ".....KKKKKK.....","....KDDDDDDK....","...KDDWWWWDDK...","...KDDWWWWDDK...",
      "...KDWGKKGWDK...","....KWWKKWWK....",".....KWWWWK.....","...KKDDDDDDKK...",
      "..KGGDDPPDDGGK..","..KgKDDGGDDKgK..","...KKDDDDDDKK...","....KDPPPPDK....",
      "....KDDGGDDK....","....KDDDDDDK....","....KKKKKKKK....","................"
    ]
  },
  hero_cleric: {
    pal: { 'K':'#1e1b4b','Y':'#facc15','y':'#fde047','W':'#f8fafc','w':'#cbd5e1','S':'#ffccaa','B':'#38bdf8' },
    grid: [
      "....KKYYYYKK....","...KYyyyyyyYK...","....KKWWWWKK....","....KWWYYWWK....",
      "....KSSSSSSK....","....KSKSSKSK....",".....KSSSSK.....","...KKWWWWWWKK...",
      "..KYYWWBBWWYYK..","..KyKWWYYWWKyK..","...KKWWYYWWKK...","....KWWWWWWK....",
      "....KWWYYWWK....","....KwwYYwwK....","....KKKKKKKK....","................"
    ]
  },
  hero_bard: {
    pal: { 'K':'#14111c','P':'#ec4899','Y':'#facc15','W':'#ffffff','S':'#ffccaa','B':'#4c1d95','b':'#7c3aed' },
    grid: [
      "..........KKK...",".....KKKKKWK....","....KPPPPPPK....","...KPPPPPPPPK...",
      "....KSSSSSSK....","....KSKSSKSK....",".....KSSSSK.....","...KKPPPPPPKK...",
      "..KbbPPYYPPbbK..","..KbKPPWWPPKbK..","...KKPPYYPPKK...","....KBBBBBBK....",
      "....KBBKKBBK....","....Kbb..bbK....","....KKK..KKK....","................"
    ]
  },
  hero_alchemist: {
    pal: { 'K':'#14111c','G':'#10b981','g':'#059669','Y':'#fbbf24','C':'#22d3ee','P':'#ec4899','S':'#ffccaa','W':'#f1f5f9','B':'#78350f' },
    grid: [
      ".....KKKKKK.....","....KBBBBBBK....","...KYYKBBKYYK...","...KCCKBBKCCK...",
      "....KSSSSSSK....","....KSKSSKSK....",".....KSSSSK.....","...KKGGGGGGKK...",
      "..KWWGGWWGGWWK..","..KWKGGWWGGKWK..","...KKGCBCPGKK...","....KggggggK....",
      "....KGGKKGGK....","....KBB..BBK....","....KKK..KKK....","................"
    ]
  },
  hero_merchant: {
    pal: { 'K':'#14111c','Y':'#fbbf24','y':'#fde047','R':'#b91c1c','S':'#ffccaa','W':'#ffffff','B':'#78350f' },
    grid: [
      ".....KKKKKK.....","....KRRRRRRK....","...KYYYYYYYYK...","..KKRRRRRRRRKK..",
      "....KSSSSSSK....","....KSKSSKSK....",".....KSSSSK.....","...KKRRRRRRKK...",
      "..KYYRRWWRRYYK..","..KyKRRYYRRKyK..","...KKYYYYYYKK...","....KRRRRRRK....",
      "....KBBKKBBK....","....KBB..BBK....","....KKK..KKK....","................"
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

function drawPixelRows(ctx, grid, pal, x, y, scale, rowStart, rowEnd, tint = null) {
  for (let r = rowStart; r <= rowEnd; r++) {
    const row = grid[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || !pal[ch]) continue;
      ctx.fillStyle = tint || pal[ch];
      ctx.fillRect(Math.floor(x + c * scale), Math.floor(y + r * scale), Math.ceil(scale), Math.ceil(scale));
    }
  }
}

function drawHeroSprite(ctx, classes, x, y, scale, tint = null, tick = 0) {
  const cls = classes || [];
  if (cls.length === 0) {
    drawPixelGrid(ctx, SPRITES.hero.grid, SPRITES.hero.pal, x, y, scale, false, tint);
    return;
  }

  if (cls.length === 1) {
    const sp = SPRITES['hero_' + cls[0]] || SPRITES.hero;
    drawPixelGrid(ctx, sp.grid, sp.pal, x, y, scale, false, tint);
    return;
  }

  // 2 อาชีพ (Pure หรือ Fusion)
  const c1 = cls[0], c2 = cls[1];
  const isPure = (c1 === c2);
  const fid = resolveFusionId(c1, c2);
  const fdef = FUSION_DEFS[fid];
  const auraColor = (fdef && fdef.color) || '#facc15';

  if (!tint) {
    ctx.save();
    ctx.globalAlpha = 0.25 + Math.sin(tick * 0.14) * 0.1;
    ctx.fillStyle = auraColor;
    ctx.fillRect(Math.floor(x + 2 * scale), Math.floor(y + 1 * scale), Math.floor(12 * scale), Math.floor(14 * scale));
    ctx.globalAlpha = 0.85;
    const sparkY = Math.round(Math.sin(tick * 0.18) * scale);
    ctx.fillRect(Math.floor(x + 1 * scale), Math.floor(y + 5 * scale + sparkY), Math.ceil(scale), Math.ceil(scale));
    ctx.fillRect(Math.floor(x + 14 * scale), Math.floor(y + 4 * scale - sparkY), Math.ceil(scale), Math.ceil(scale));
    ctx.restore();
  }

  const sp1 = SPRITES['hero_' + c1] || SPRITES.hero;
  const sp2 = SPRITES['hero_' + c2] || SPRITES.hero;

  if (isPure) {
    // อาชีพบริสุทธิ์: สไปรต์เต็ม + มงกุฎ
    drawPixelGrid(ctx, sp1.grid, sp1.pal, x, y, scale, false, tint);
    if (!tint) {
      const crown = ["K.K.K", "KYKYK", "YYYYY"];
      const cPal = { 'K':'#14111c', 'Y':auraColor };
      drawPixelGrid(ctx, crown, cPal, x + 5.5 * scale, y - 2.5 * scale, scale * 0.9, false);
    }
  } else {
    // อาชีพผสม: หัว/หมวกของอาชีพ 1 (แถว 0-6) + ชุด/เกราะของอาชีพ 2 (แถว 7-15)
    drawPixelRows(ctx, sp2.grid, sp2.pal, x, y, scale, 7, 15, tint);
    drawPixelRows(ctx, sp1.grid, sp1.pal, x, y, scale, 0, 6, tint);
    if (!tint) {
      ctx.fillStyle = auraColor;
      ctx.fillRect(Math.floor(x + 2 * scale), Math.floor(y + 7 * scale), Math.ceil(scale), Math.ceil(scale * 2));
      ctx.fillRect(Math.floor(x + 13 * scale), Math.floor(y + 7 * scale), Math.ceil(scale), Math.ceil(scale * 2));
    }
  }
}