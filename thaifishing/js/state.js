// ==========================================
// STATE, LEVEL FORMULA & SAVE SYSTEM
// ==========================================

const SAVE_KEY = 'thai_fishing_save_v1';

const DEFAULT_STATE = {
  money: 150,
  level: 1,
  exp: 0,
  rodLv: 1,
  reelLv: 1,
  lineLv: 1,
  rodPlus: 0,
  reelPlus: 0,
  linePlus: 0,
  boatLv: 0,
  apexMode: false,
  apexCaught: 0,
  buffs: { chum: 0, tonic: 0, shockLeader: 0 },
  currentMap: 'central',
  unlockedMaps: ['central'],
  selectedBait: 'bread',
  targetDepth: 1.5,
  baits: { bread: 999, worm: 5, fermented: 0, shrimp: 0, livefish: 0, softlure: 0, frog: 0 },
  collection: {}
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));

function expToNext(lv) {
  return Math.round(100 * Math.pow(1.32, lv - 1));
}

function getPlusCost(plusLv) {
  return Math.round(3200 * Math.pow(1.55, plusLv));
}

function getPlusReqLevel(plusLv) {
  return 4 + plusLv * 2;
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    const base = JSON.parse(JSON.stringify(DEFAULT_STATE));
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ...base,
        ...parsed,
        baits: { ...base.baits, ...(parsed.baits || {}) },
        buffs: { ...base.buffs, ...(parsed.buffs || {}) },
        collection: { ...(parsed.collection || {}) }
      };
      const validIds = MAPS.map(m => m.id);
      if (!validIds.includes(state.currentMap)) state.currentMap = 'central';
      state.unlockedMaps = (state.unlockedMaps || []).filter(id => validIds.includes(id));
      if (!state.unlockedMaps.includes('central')) state.unlockedMaps.unshift('central');
      if (!BAITS[state.selectedBait]) state.selectedBait = 'bread';
      if (state.level < 1) state.level = 1;
      if (state.exp < 0) state.exp = 0;
    } else {
      state = base;
    }
  } catch (e) {
    console.warn('Load failed', e);
  }
}

function saveGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function exportSaveFile() {
  saveGame();
  const dataStr = JSON.stringify(state, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `thai-fishing-save-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  setStatus('💾 ส่งออกไฟล์เซฟเรียบร้อยแล้ว!');
}

function importSaveFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const imported = JSON.parse(e.target.result);
      if (!imported || typeof imported.money !== 'number' || typeof imported.collection !== 'object' || Array.isArray(imported.collection)) {
        throw new Error('ไฟล์เซฟไม่ถูกต้อง');
      }
      if (typeof gamePhase !== 'undefined' && gamePhase !== 'IDLE') {
        resetToIdle();
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(imported));
      loadSave();
      saveGame();
      updateHUD();
      closeModal('saveModal');
      playSound('win');
      setStatus('📂 กู้คืนข้อมูลเซฟสำเร็จแล้ว!');
      alert('กู้คืนข้อมูลเซฟสำเร็จ!');
    } catch (err) {
      alert('ไม่สามารถนำเข้าไฟล์เซฟได้: ' + err.message);
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file);
}

function resetGame() {
  if (confirm('ต้องการล้างข้อมูลและเริ่มเล่นใหม่ทั้งหมดหรือไม่?')) {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  }
}