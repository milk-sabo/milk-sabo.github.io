// ==========================================
// WEB AUDIO SYNTHESIZER & MP3 BGM SYSTEM
// ==========================================

let isMuted = false;
let audioCtx = null;

// --- MP3 BGM Setup ---
const bgmNormal = new Audio('audio/bgm-normal.mp3');
bgmNormal.loop = true;
bgmNormal.volume = 0.25; // ปรับความดัง 0.0 - 1.0

const bgmFight = new Audio('audio/bgm-fight.mp3');
bgmFight.loop = true;
bgmFight.volume = 0.42;

let currentBgmMode = 'normal'; // 'normal' | 'fight'
let audioUnlocked = false;

function playBgm(mode = currentBgmMode) {
  currentBgmMode = mode;
  if (isMuted) {
    bgmNormal.pause();
    bgmFight.pause();
    return;
  }

  if (mode === 'fight') {
    bgmNormal.pause();
    if (bgmFight.paused) {
      bgmFight.currentTime = 0; // ให้เพลงสู้ปลาขึ้นอินโทรใหม่ทุกครั้งที่ปลากินเบ็ด
      bgmFight.play().catch(() => {});
    }
  } else {
    bgmFight.pause();
    bgmFight.currentTime = 0;
    if (bgmNormal.paused) {
      bgmNormal.play().catch(() => {});
    }
  }
}

// ปลดล็อกเสียงเมื่อผู้เล่นแตะ/คลิกหน้าจอครั้งแรก (ตามนโยบายเบราว์เซอร์)
function unlockBgmOnFirstInteraction() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  if (!isMuted) {
    playBgm(currentBgmMode);
  }
}
window.addEventListener('pointerdown', unlockBgmOnFirstInteraction, { once: true });
window.addEventListener('keydown', unlockBgmOnFirstInteraction, { once: true });

// --- Web Audio SFX ---
function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function toggleMute() {
  isMuted = !isMuted;
  document.getElementById('btnMute').textContent = isMuted ? '🔇' : '🔊';
  if (isMuted) {
    bgmNormal.pause();
    bgmFight.pause();
  } else {
    playBgm(currentBgmMode);
  }
}

function playSound(type) {
  if (isMuted) return;
  try {
    const ctx = getAudio();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'cast') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.25);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now); osc.stop(now + 0.26);
    } else if (type === 'splash') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
      osc.start(now); osc.stop(now + 0.2);
    } else if (type === 'bite') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1180, now + 0.08);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now); osc.stop(now + 0.26);
    } else if (type === 'warn') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.setValueAtTime(660, now + 0.07);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);
      osc.start(now); osc.stop(now + 0.15);
    } else if (type === 'tick') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(420, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.03);
      osc.start(now); osc.stop(now + 0.035);
    } else if (type === 'win') {
      [523, 659, 784, 1046].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0.15, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.005, now + i * 0.08 + 0.25);
        o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.26);
      });
    } else if (type === 'levelup') {
      [587, 740, 880, 1175, 1480].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + i * 0.07);
        g.gain.setValueAtTime(0.16, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.005, now + i * 0.07 + 0.28);
        o.start(now + i * 0.07); o.stop(now + i * 0.07 + 0.29);
      });
    } else if (type === 'snap') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.35);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now); osc.stop(now + 0.36);
    }
  } catch (e) {}
}