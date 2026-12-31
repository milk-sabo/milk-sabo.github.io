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
  difficulty: 0,
  apexCaught: 0,
  mythicCaught: 0,
  buffs: { chum: 0, tonic: 0, shockLeader: 0, masterElixir: 0 },
  skills: { focus: 0, hawk: 0, arm: 0, endurance: 0 },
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
  return Math.round(3200 * Math.pow(1.52, plusLv));
}

function getPlusReqLevel(plusLv) {
  return 4 + Math.floor(plusLv * 1.5);
}

function getSkillCost(skill, curLv) {
  return Math.round(skill.baseCost * Math.pow(skill.mult, curLv));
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
        skills: { ...base.skills, ...(parsed.skills || {}) },
        collection: { ...(parsed.collection || {}) }
      };
      // Migrate old apexMode boolean
      if (parsed.apexMode === true && typeof parsed.difficulty !== 'number') {
        state.difficulty = 1;
      }
      if (typeof state.difficulty !== 'number' || state.difficulty < 0 || state.difficulty >= DIFFICULTIES.length) {
        state.difficulty = 0;
      }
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