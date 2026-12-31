// ==========================================
// FISH, PRAWN & CRAB SVG ILLUSTRATION RENDERER
// ==========================================

function drawFishSVG(fish, width = 80, height = 50, isUnknown = false, uidSuffix = '') {
  const gradId = `g_${fish.id}_${uidSuffix}`;
  const c1 = isUnknown ? '#1e293b' : fish.color1;
  const c2 = isUnknown ? '#0f172a' : fish.color2;
  const fc = isUnknown ? '#1e293b' : fish.finColor;
  const eye = isUnknown ? '' : '<circle cx="62" cy="22" r="2.6" fill="#fff"/><circle cx="63" cy="22" r="1.4" fill="#000"/>';

  let patternOverlay = '';
  if (!isUnknown && fish.pattern === 'stripes') {
    patternOverlay = `<path d="M30,19 L28,31 M38,17 L36,33 M46,18 L44,32 M54,20 L52,30" stroke="rgba(0,0,0,0.28)" stroke-width="2" stroke-linecap="round"/>`;
  } else if (!isUnknown && fish.pattern === 'tiger') {
    patternOverlay = `<path d="M26,18 L24,32 M35,16 L32,34 M44,16 L41,34 M53,18 L51,32" stroke="rgba(15,23,42,0.72)" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (!isUnknown && fish.pattern === 'spots') {
    patternOverlay = `
      <circle cx="32" cy="24" r="2" fill="rgba(0,0,0,0.35)"/>
      <circle cx="42" cy="22" r="2.2" fill="rgba(0,0,0,0.35)"/>
      <circle cx="49" cy="27" r="1.8" fill="rgba(0,0,0,0.35)"/>
      <circle cx="38" cy="29" r="1.6" fill="rgba(0,0,0,0.35)"/>
    `;
  } else if (!isUnknown && fish.pattern === 'glass') {
    patternOverlay = `<path d="M18,25 L58,25 M28,20 L26,30 M36,20 L34,30 M44,20 L42,30" stroke="rgba(255,255,255,0.6)" stroke-width="1"/>`;
  }

  let body = '';
  if (fish.shape === 'crab') {
    const legCol = isUnknown ? '#1e293b' : '#166534';
    const clawCol = isUnknown ? '#1e293b' : '#b45309';
    body = `
      <path d="M28,24 L14,18 M26,28 L12,28 M28,32 L15,38 M52,24 L66,18 M54,28 L68,28 M52,32 L65,38" stroke="${legCol}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M30,19 Q20,12 22,5 L27,9 L31,5 Q33,13 34,19" stroke="${clawCol}" stroke-width="3" fill="${clawCol}" stroke-linejoin="round"/>
      <path d="M50,19 Q60,12 58,5 L53,9 L49,5 Q47,13 46,19" stroke="${clawCol}" stroke-width="3" fill="${clawCol}" stroke-linejoin="round"/>
      <ellipse cx="40" cy="27" rx="16" ry="12" fill="url(#${gradId})"/>
      ${isUnknown ? '' : '<circle cx="34" cy="18" r="2" fill="#000"/><circle cx="46" cy="18" r="2" fill="#000"/>'}
    `;
    return `<svg width="${width}" height="${height}" viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>${body}</svg>`;
  } else if (fish.shape === 'prawn') {
    const clawColor = isUnknown ? '#1e293b' : '#2563eb';
    body = `
      <path d="M12,28 L3,21 L6,28 L4,35 Z" fill="${fc}"/>
      <path d="M12,28 Q24,14 48,18 Q56,22 52,30 Q36,30 12,28 Z" fill="url(#${gradId})"/>
      ${isUnknown ? '' : '<path d="M22,20 L20,28 M30,18 L28,28 M38,18 L36,28" stroke="rgba(0,0,0,0.25)" stroke-width="1.3"/>'}
      <path d="M46,27 Q62,32 76,22 L72,18 M76,22 L74,26" stroke="${clawColor}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M48,29 Q60,36 73,31" stroke="${clawColor}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${isUnknown ? '' : '<path d="M52,20 Q36,6 10,8 M52,21 Q32,12 12,15" stroke="#93c5fd" stroke-width="1" fill="none"/>'}
      ${isUnknown ? '' : '<circle cx="51" cy="21" r="2.2" fill="#000"/>'}
    `;
    return `<svg width="${width}" height="${height}" viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>${body}</svg>`;
  } else if (fish.shape === 'eel') {
    body = `
      <path d="M6,26 Q20,16 34,26 T62,24 Q72,22 75,25 Q72,29 62,29 Q48,34 34,30 T6,26 Z" fill="url(#${gradId})"/>
      ${isUnknown ? '' : '<circle cx="69" cy="24" r="2" fill="#fff"/><circle cx="70" cy="24" r="1.1" fill="#000"/>'}
    `;
    return `<svg width="${width}" height="${height}" viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>${body}</svg>`;
} else if (fish.shape === 'turtle') {
    const shellCol = isUnknown ? '#1e293b' : c1;
    const skinCol = isUnknown ? '#1e293b' : c2;
    body = `
      <ellipse cx="26" cy="14" rx="7" ry="4" transform="rotate(-25 26 14)" fill="${skinCol}"/>
      <ellipse cx="52" cy="14" rx="7" ry="4" transform="rotate(25 52 14)" fill="${skinCol}"/>
      <ellipse cx="26" cy="36" rx="7" ry="4" transform="rotate(25 26 36)" fill="${skinCol}"/>
      <ellipse cx="52" cy="36" rx="7" ry="4" transform="rotate(-25 52 36)" fill="${skinCol}"/>
      <ellipse cx="64" cy="25" rx="9" ry="5" fill="${skinCol}"/>
      <ellipse cx="39" cy="25" rx="18" ry="13" fill="${shellCol}"/>
      ${isUnknown ? '' : '<circle cx="67" cy="23" r="1.8" fill="#000"/>'}
    `;
    return `<svg width="${width}" height="${height}" viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  } else if (fish.shape === 'sword') {
    body = `
      <path d="M10,25 L2,14 L6,25 L2,36 Z" fill="${fc}"/>
      <path d="M10,25 Q30,14 56,21 L78,24 L56,28 Q30,36 10,25 Z" fill="url(#${gradId})"/>
      <path d="M24,18 Q36,4 48,17 Z" fill="${fc}"/>
      ${patternOverlay}
    `;  
} else if (fish.shape === 'catfish') {
    body = `
      <path d="M12,25 L4,17 L7,25 L4,33 Z" fill="${fc}"/>
      <path d="M12,25 Q30,13 58,18 Q72,22 72,26 Q72,32 56,34 Q30,36 12,25 Z" fill="url(#${gradId})"/>
      <path d="M35,17 L40,9 L47,17 Z" fill="${fc}"/>
      ${patternOverlay}
      ${isUnknown ? '' : '<path d="M70,27 Q77,32 75,38 M68,28 Q73,35 69,41" stroke="#cbd5e1" stroke-width="1.3" fill="none"/>'}
    `;
  } else if (fish.shape === 'long') {
    body = `
      <path d="M12,25 L3,16 L6,25 L3,34 Z" fill="${fc}"/>
      <path d="M12,25 Q35,15 62,19 Q75,23 74,26 Q72,31 58,33 Q32,35 12,25 Z" fill="url(#${gradId})"/>
      <path d="M22,18 Q40,12 52,18 Z" fill="${fc}"/>
      ${patternOverlay}
    `;
  } else if (fish.shape === 'ray') {
    body = `
      <path d="M6,26 L26,25" stroke="${fc}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M22,25 Q45,5 72,25 Q45,45 22,25 Z" fill="url(#${gradId})"/>
    `;
  } else if (fish.shape === 'shark') {
    body = `
      <path d="M14,25 L2,12 L8,25 L3,37 Z" fill="${fc}"/>
      <path d="M14,25 Q35,12 60,18 Q74,23 74,26 Q72,32 56,34 Q34,37 14,25 Z" fill="url(#${gradId})"/>
      <path d="M36,16 L43,5 L50,17 Z" fill="${fc}"/>
      ${patternOverlay}
    `;
  } else if (fish.shape === 'feather') {
    body = `
      <path d="M10,27 Q35,10 64,21 Q74,24 72,28 Q64,36 10,27 Z" fill="url(#${gradId})"/>
      <path d="M40,15 L44,7 L50,16 Z" fill="${fc}"/>
      ${patternOverlay}
      ${isUnknown || fish.pattern ? '' : '<circle cx="26" cy="28" r="2" fill="#0f172a"/><circle cx="34" cy="29" r="2" fill="#0f172a"/><circle cx="42" cy="29" r="2" fill="#0f172a"/>'}
    `;
  } else if (fish.shape === 'bass') {
    body = `
      <path d="M13,25 L4,14 L8,25 L4,36 Z" fill="${fc}"/>
      <path d="M13,25 Q36,11 64,19 Q75,24 74,26 Q66,35 38,37 Q22,36 13,25 Z" fill="url(#${gradId})"/>
      <path d="M32,16 L38,8 L48,14 L53,16 Z" fill="${fc}"/>
      <path d="M35,35 L42,42 L48,35 Z" fill="${fc}"/>
      ${patternOverlay}
    `;
  } else {
    body = `
      <path d="M14,25 L4,14 L8,25 L4,36 Z" fill="${fc}"/>
      <path d="M14,25 Q38,7 66,20 Q74,25 66,31 Q38,43 14,25 Z" fill="url(#${gradId})"/>
      <path d="M30,14 Q42,6 54,15 Z" fill="${fc}"/>
      <path d="M36,36 L43,43 L49,35 Z" fill="${fc}"/>
      ${patternOverlay}
    `;
  }

  return `
    <svg width="${width}" height="${height}" viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      ${body}
      ${eye}
    </svg>
  `;
}