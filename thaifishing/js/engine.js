// ==========================================
// FISHING GAMEPLAY ENGINE & CANVAS RENDERER
// ==========================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- Exhaustion Tuning Constants ---
const EXHAUST_DURATION = 2.0;   // ระยะเวลาที่ปลาหมดแรงสนิท (วินาที)
const FATIGUE_THRESHOLD = 100;  // ค่าความเหนื่อยสะสมถึงจุดนี้แล้วจะหมดแรง
const FATIGUE_PER_SEC = 3.5;    // ความเหนื่อยพื้นฐานต่อวินาที
const FATIGUE_THRASH_SEC = 2.5; // ความเหนื่อยเพิ่มต่อวิเมื่อปลาสะบัดแรง
const FATIGUE_REEL_SEC = 1.5;   // ความเหนื่อยเพิ่มต่อวิเมื่อผู้เล่นดึงสู้
const FATIGUE_PER_JUMP = 16;    // ความเหนื่อยเพิ่มต่อการโดด 1 ครั้ง

let gamePhase = 'IDLE';
let activeFish = null;
let isApexFight = false;
let isMythicFight = false;
let fishDistance = 0;
let maxFishDistance = 20;
let lineTension = 0;
let isReeling = false;
let isFishThrashing = false;
let thrashTimer = 0;
let waitTimer = 0;
let castProgress = 0;
let lureDepthRatio = 0.4;
let tickAccumulator = 0;
let waveTime = 0;
let biteFishShadowX = 0;

// Fish Exhaustion State
let fishFatigue = 0;
let isFishExhausted = false;
let exhaustTimer = 0;
let jumpCountInFight = 0;

// Bubble System
let bubbles = [];
let bubbleSpawnTimer = 0;

// Jump Mechanic State
let jumpState = 'NONE'; // 'NONE' | 'WARNING' | 'JUMPING'
let jumpCooldown = 4.0;
let jumpTimer = 0;
let jumpWarnTotal = 1.0;
let jumpDuration = 1.35;
let jumpGrace = 0;
let jumpBeepStep = -1;

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

function getMap() {
  return MAPS.find(m => m.id === state.currentMap) || MAPS[0];
}

function getDiff() {
  return DIFFICULTIES[state.difficulty || 0] || DIFFICULTIES[0];
}

function getEffectiveGear() {
  const baseRod = UPGRADE_TABLES.rod[state.rodLv - 1];
  const baseReel = UPGRADE_TABLES.reel[state.reelLv - 1];
  const baseLine = UPGRADE_TABLES.line[state.lineLv - 1];
  const armBonus = 1 + (state.skills?.arm || 0) * 0.10;
  const enduBonus = 1 + (state.skills?.endurance || 0) * 0.06;
  return {
    rodPower: +(baseRod.power * (1 + state.rodPlus * 0.075) * enduBonus).toFixed(2),
    reelSpeed: +(baseReel.speed * (1 + state.reelPlus * 0.075) * armBonus).toFixed(2),
    lineMaxLoad: Math.round(baseLine.maxLoad * (1 + state.linePlus * 0.085)),
    lineLabelKg: Math.round(baseLine.labelKg * (1 + state.linePlus * 0.11))
  };
}

function getNextJumpCooldown(diff) {
  const base = (isMythicFight ? 3.2 : (isApexFight ? 3.8 : 4.8)) + Math.random() * 2.2;
  return Math.max(2.8, base * diff.jumpRate);
}

function setStatus(text, style = '') {
  const el = document.getElementById('statusBanner');
  el.textContent = text;
  el.className = 'status-banner ' + style;
}

function cycleDifficulty() {
  if (gamePhase !== 'IDLE') {
    alert('กรุณาเก็บเบ็ดก่อนสลับโหมด!');
    return;
  }
  let next = (state.difficulty + 1) % DIFFICULTIES.length;
  if (state.level < DIFFICULTIES[next].reqLv) {
    if (state.difficulty === 0) {
      alert(`ต้องมีเลเวลผู้เล่นอย่างน้อย Lv.${DIFFICULTIES[1].reqLv} เพื่อปลดล็อกโหมดท้าทาย!`);
      return;
    }
    next = 0;
  }
  state.difficulty = next;
  saveGame();
  updateHUD();
  const d = getDiff();
  if (d.id === 0) setStatus('สลับเป็น 🌊 โหมดปกติ');
  else setStatus(`${d.label} (แรงดึง x${d.strMult}, รางวัล x${d.rewardMult})!`, d.id >= 3 ? 'danger' : 'bite');
}

function getMatchingFish() {
  const map = getMap();
  return FISH_DB.filter(f =>
    f.map === map.id &&
    state.targetDepth >= f.minDepth &&
    state.targetDepth <= f.maxDepth &&
    f.baits.includes(state.selectedBait)
  );
}

function handleCastBtn() {
  if (gamePhase === 'IDLE') {
    const bait = BAITS[state.selectedBait];
    if (!bait.reusable && (state.baits[bait.id] || 0) <= 0) {
      alert(`เหยื่อ "${bait.name}" หมดแล้ว! กรุณาซื้อเพิ่มที่ร้านค้า หรือเปลี่ยนไปใช้ขนมปัง`);
      return;
    }
    const candidates = getMatchingFish();
    if (candidates.length === 0) {
      setStatus('⚠️ ไม่มีสัตว์น้ำกินเหยื่อนี้ในความลึกนี้ ลองปรับความลึกหรือเปลี่ยนเหยื่อ!', 'danger');
      return;
    }

    if (!bait.reusable) {
      state.baits[bait.id]--;
      saveGame();
      updateHUD();
    }

    gamePhase = 'CASTING';
    castProgress = 0;
    const map = getMap();
    lureDepthRatio = Math.min(0.92, Math.max(0.12, state.targetDepth / map.maxDepth));
    waitTimer = 1.6 + Math.random() * 2.1;
    biteFishShadowX = -100;
    playSound('cast');

    document.getElementById('prepControls').style.opacity = '0.45';
    document.getElementById('prepControls').style.pointerEvents = 'none';
    const btnCast = document.getElementById('btnCast');
    btnCast.textContent = '↩️ ดึงเบ็ดกลับ';
    btnCast.classList.add('cancel');
    setStatus('กำลังเหวี่ยงเบ็ดลงน้ำ...');
  } else if (gamePhase === 'CASTING' || gamePhase === 'WAITING') {
    resetToIdle('เก็บเบ็ดเรียบร้อย เลือกหมายหรือเหยื่อใหม่ได้');
  }
}

function resetToIdle(msg) {
  gamePhase = 'IDLE';
  isReeling = false;
  activeFish = null;
  isApexFight = false;
  isMythicFight = false;
  jumpState = 'NONE';
  fishFatigue = 0;
  isFishExhausted = false;
  exhaustTimer = 0;
  jumpCountInFight = 0;
  if (typeof playBgm === 'function') playBgm('normal');

  const stageEl = document.getElementById('stageContainer');
  if (stageEl) stageEl.classList.remove('fighting');

  document.getElementById('fightHud').classList.remove('active');
  const btnReelEl = document.getElementById('btnReel');
  btnReelEl.style.display = 'none';
  btnReelEl.classList.remove('reeling', 'jump-danger');
  btnReelEl.textContent = '✊ กดค้างเพื่อม้วนสาย (HOLD)';
  const btnCast = document.getElementById('btnCast');
  btnCast.style.display = 'block';
  btnCast.textContent = '🎣 เหวี่ยงเบ็ด';
  btnCast.classList.remove('cancel');
  document.getElementById('prepControls').style.opacity = '1';
  document.getElementById('prepControls').style.pointerEvents = 'auto';
  if (msg) setStatus(msg);
}

function startBiteAndFight() {
  const candidates = getMatchingFish();
  const weights = candidates.map(f => 1 / Math.sqrt(f.strength));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * totalW;
  let chosen = candidates[0];
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) { chosen = candidates[i]; break; }
  }

  const boat = BOATS[state.boatLv] || BOATS[0];
  const diff = getDiff();

  let apexChance = 0.06 + Math.min(0.18, (state.level - 1) * 0.015) + boat.apexBonus + diff.apexAdd;
  if (state.buffs.chum > 0) apexChance += 0.42;

  let mythicChance = diff.mythicAdd + (state.skills?.hawk || 0) * 0.02 + (state.buffs.masterElixir > 0 ? 0.16 : 0);

  isMythicFight = Math.random() < Math.min(0.55, mythicChance);
  isApexFight = isMythicFight || (Math.random() < Math.min(0.95, apexChance));
  activeFish = chosen;
  gamePhase = 'FIGHTING';

  const stageEl = document.getElementById('stageContainer');
  if (stageEl) stageEl.classList.add('fighting');

  const variantMult = isMythicFight ? 1.45 : (isApexFight ? 1.25 : 1.0);
  const effStrength = chosen.strength * diff.strMult * variantMult;
  const rawDist = 17 + Math.min(24, effStrength * 0.14);
  maxFishDistance = +(rawDist * (1 - boat.distRed)).toFixed(1);
  fishDistance = maxFishDistance * 0.75;
  lineTension = 22;
  isFishThrashing = false;
  thrashTimer = 1.4 + Math.random() * 1.4;

  // Reset Exhaustion & Jump cycle
  fishFatigue = 0;
  isFishExhausted = false;
  exhaustTimer = 0;
  jumpCountInFight = 0;

  jumpState = 'NONE';
  jumpCooldown = getNextJumpCooldown(diff);
  jumpTimer = 0;
  jumpGrace = 0;
  jumpBeepStep = -1;

  playSound('bite');
  if (typeof playBgm === 'function') playBgm('fight');

  if (isMythicFight) {
    setStatus(`✨💀 ปลาทมิฬ "${chosen.name}" ปรากฏตัว!! ระวังจังหวะกระโดด!`, 'danger');
  } else if (isApexFight) {
    setStatus(`👑 จ้าวถิ่น "${chosen.name}" กินเบ็ด!! ระวังจังหวะปลาโดด!`, 'bite');
  } else {
    setStatus('🚨 กินเบ็ดแล้ว! กดปุ่มค้างเพื่อม้วนสาย!', 'bite');
  }
  document.getElementById('btnCast').style.display = 'none';
  document.getElementById('btnReel').style.display = 'block';
  document.getElementById('fightHud').classList.add('active');
}

function catchSuccess() {
  const fish = activeFish;
  const boat = BOATS[state.boatLv] || BOATS[0];
  const diff = getDiff();

  let weightMult = 1 + Math.min(0.35, (state.level - 1) * 0.015) + (state.skills?.hawk || 0) * 0.06;
  if (isMythicFight) weightMult *= (2.2 + Math.random() * 0.7);
  else if (isApexFight) weightMult *= (1.55 + Math.random() * 0.45);
  if (state.buffs.chum > 0) weightMult *= 1.2;
  if (state.buffs.masterElixir > 0) weightMult *= 1.35;

  const w = +((fish.minW + Math.random() * (fish.maxW - fish.minW)) * weightMult).toFixed(2);
  const len = Math.round(w * 5.4 + fish.lenRatio * (0.85 + Math.random() * 0.35));

  let priceMult = (1 + boat.priceBonus) * diff.rewardMult;
  if (isMythicFight) priceMult *= 3.2;
  else if (isApexFight) priceMult *= 2.0;
  if (state.buffs.tonic > 0) priceMult *= 1.4;
  const price = Math.max(15, Math.round(w * fish.basePrice * priceMult));

  const prev = state.collection[fish.id];
  const isNewSpecies = !prev;
  const isNewRecord = prev && w > prev.maxW;

  let expGain = Math.round((12 + fish.strength * 0.75 + w * 2.2) * diff.rewardMult);
  if (isMythicFight) expGain = Math.round(expGain * 2.8);
  else if (isApexFight) expGain = Math.round(expGain * 1.8);
  if (isNewSpecies) expGain = Math.round(expGain * 1.5);
  if (isNewRecord) expGain = Math.round(expGain * 1.2);
  expGain = Math.round(expGain * (1 + boat.expBonus + (state.buffs.tonic > 0 ? 0.4 : 0)));

  if (!prev) {
    state.collection[fish.id] = { count: 1, maxW: w, maxL: len };
  } else {
    prev.count++;
    if (w > prev.maxW) prev.maxW = w;
    if (len > prev.maxL) prev.maxL = len;
  }

  if (isApexFight) state.apexCaught = (state.apexCaught || 0) + 1;
  if (isMythicFight) state.mythicCaught = (state.mythicCaught || 0) + 1;

  if (state.buffs.chum > 0) state.buffs.chum--;
  if (state.buffs.tonic > 0) state.buffs.tonic--;
  if (state.buffs.masterElixir > 0) state.buffs.masterElixir--;

  state.money += price;
  state.exp += expGain;

  let leveledUp = false;
  while (state.exp >= expToNext(state.level)) {
    state.exp -= expToNext(state.level);
    state.level++;
    leveledUp = true;
  }

  saveGame();
  updateHUD();
  playSound(leveledUp ? 'levelup' : 'win');

  let badges = '';
  if (isMythicFight) badges += '<span class="badge-new" style="background:linear-gradient(90deg,#581c87,#ec4899)">✨ ปลาทมิฬ/ตำนาน!</span> ';
  else if (isApexFight) badges += '<span class="badge-new" style="background:linear-gradient(90deg,#991b1b,#f59e0b)">👑 จ้าวถิ่น!</span> ';
  if (isNewSpecies) badges += '<span class="badge-new">✨ ค้นพบชนิดใหม่!</span> ';
  if (isNewRecord) badges += '<span class="badge-new" style="background:linear-gradient(90deg,#0284c7,#22c55e)">🏆 สถิติน้ำหนักใหม่!</span>';

  const prefix = isMythicFight ? '✨ ทมิฬ ' : (isApexFight ? '👑 จ้าวถิ่น ' : '');
  document.getElementById('catchBadges').innerHTML = badges;
  document.getElementById('catchFishName').textContent = prefix + fish.name;
  document.getElementById('catchFishCanvasWrap').innerHTML = drawFishSVG(fish, 170, 105, false, 'catch');
  document.getElementById('catchFishDesc').textContent = fish.desc;
  document.getElementById('catchWeight').textContent = `${w} กก.`;
  document.getElementById('catchLength').textContent = `${len} ซม.`;
  document.getElementById('catchPrice').textContent = price.toLocaleString();
  document.getElementById('catchExp').textContent = expGain.toLocaleString();
  document.getElementById('catchLvUpNote').textContent = leveledUp ? ` 🎉 LEVEL UP -> Lv.${state.level}!` : '';

  openModal('catchModal');
  const caughtLabel = prefix + fish.name;
  resetToIdle(leveledUp
    ? `🎉 อัปเลเวลเป็น Lv.${state.level}! ตก "${caughtLabel}" ได้ +${price.toLocaleString()} ฿`
    : `ตก "${caughtLabel}" สำเร็จ! (+${price.toLocaleString()} ฿, +${expGain} EXP)`
  );
  if (leveledUp) {
    setStatus(`🎉 LEVEL UP! ถึงเลเวล Lv.${state.level} แล้ว!`, 'levelup');
  }
}

// ==========================================
// REEL INPUT HANDLING
// ==========================================
const btnReel = document.getElementById('btnReel');

function startReeling(e) {
  if (gamePhase !== 'FIGHTING') return;
  if (e) e.preventDefault();
  isReeling = true;
  btnReel.classList.add('reeling');
}

function stopReeling() {
  isReeling = false;
  btnReel.classList.remove('reeling');
}

btnReel.addEventListener('pointerdown', startReeling);
window.addEventListener('pointerup', stopReeling);
window.addEventListener('pointercancel', stopReeling);
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && gamePhase === 'FIGHTING' && !e.repeat) {
    e.preventDefault();
    startReeling();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') stopReeling();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopReeling();
});

// ==========================================
// MAIN LOOP (BATTERY SAVER), PHYSICS & RENDERING
// ==========================================
let lastTime = performance.now();
let lastRenderTime = performance.now();

function loop(now) {
  requestAnimationFrame(loop);

  if (document.hidden) {
    lastTime = now;
    lastRenderTime = now;
    return;
  }

  const minFrameInterval = (gamePhase === 'IDLE') ? 50 : 0;
  if (now - lastRenderTime < minFrameInterval) {
    return;
  }
  lastRenderTime = now;

  const dt = Math.min(0.08, (now - lastTime) / 1000);
  lastTime = now;
  waveTime += dt;

  updatePhysics(dt);
  renderScene();
}

function updatePhysics(dt) {
  bubbleSpawnTimer -= dt;
  if (bubbleSpawnTimer <= 0) {
    bubbleSpawnTimer = 0.22 + Math.random() * 0.25;
    if (bubbles.length < 35) {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const r = 1.5 + Math.random() * 2.8;
      bubbles.push({
        x: Math.random() * w,
        y: h + r + 4,
        r: r,
        vy: 24 + Math.random() * 26
      });
    }
  }
  const waterTop = canvas.clientHeight * 0.38;
  bubbles.forEach(b => b.y -= b.vy * dt);
  bubbles = bubbles.filter(b => b.y + b.r > waterTop);

  if (gamePhase === 'CASTING') {
    castProgress += dt * 1.6;
    if (castProgress >= 1) {
      castProgress = 1;
      gamePhase = 'WAITING';
      playSound('splash');
      setStatus(`กำลังรอเหยื่อทำงาน... (ลึก ${state.targetDepth} ม.)`);
    }
  } else if (gamePhase === 'WAITING') {
    waitTimer -= dt;
    if (waitTimer < 1.2) {
      biteFishShadowX += dt * 95;
    }
    if (waitTimer <= 0) {
      startBiteAndFight();
    }
  } else if (gamePhase === 'FIGHTING' && activeFish) {
    const gear = getEffectiveGear();
    const diff = getDiff();
    const fatigueMult = diff.fatigueMult ?? 1.0;
    const variantMult = isMythicFight ? 1.45 : (isApexFight ? 1.25 : 1.0);
    const isEnraged = (fishDistance / maxFishDistance) < 0.30;
    const effStrength = activeFish.strength * diff.strMult * variantMult * (isEnraged ? 1.10 : 1.0);
    const fishPowerRatio = effStrength / gear.lineMaxLoad;
    const moodEl = document.getElementById('fishMood');

    if (isFishExhausted) {
      // ---- EXHAUSTED PHASE (2 SECONDS STEADY WINDOW) ----
      exhaustTimer -= dt;
      jumpState = 'NONE';
      isFishThrashing = false;

      moodEl.className = 'fish-mood mood-exhausted';
      moodEl.textContent = `😵 ปลาหมดแรง! ม้วนสายต่อได้เลย! (${Math.max(0, exhaustTimer).toFixed(1)} วิ)`;
      btnReel.classList.remove('jump-danger');
      btnReel.textContent = '⚡ กดค้างม้วนสาย! (ปลาหมดแรง)';

      if (isReeling) {
        tickAccumulator += dt;
        if (tickAccumulator > 0.09) {
          playSound('tick');
          tickAccumulator = 0;
        }
        const steadyPull = Math.max(0.4, gear.reelSpeed * 1.05 - (effStrength * 0.038));
        fishDistance -= steadyPull * dt;
        lineTension += Math.max(4, 9 * fishPowerRatio / gear.rodPower) * dt;
      } else {
        // ปลาหมดแรง: ไม่ว่ายหนี และแรงตึงลดลงไว
        lineTension -= 38 * gear.rodPower * dt;
      }

      if (exhaustTimer <= 0) {
        isFishExhausted = false;
        fishFatigue = 0;
        thrashTimer = 1.3 + Math.random() * 1.2;
        jumpCooldown = Math.max(2.5, getNextJumpCooldown(diff));
        setStatus('🌊 ปลาเริ่มฟื้นตัวแล้ว! ระวังแรงกระชากต่อ!');
      }
    } else {
      // ---- NORMAL / JUMP / THRASH FIGHTING PHASE ----
      if (jumpState === 'NONE') {
        if (fishDistance >= 5.5) {
          jumpCooldown -= dt;
          if (jumpCooldown <= 0) {
            jumpState = 'WARNING';
            const focusBonus = (state.skills?.focus || 0) * 0.15;
            jumpWarnTotal = Math.max(0.65, 1.0 + focusBonus - diff.jumpPenalty);
            jumpTimer = jumpWarnTotal;
            jumpBeepStep = Math.ceil(jumpTimer * 3);
            playSound('warn');
            setStatus(`⚠️ ปลาเตรียมกระโดด! หยุดม้วนสายใน ${jumpTimer.toFixed(1)} วิ!`, 'bite');
          }
        } else {
          // ใกล้ฝั่งกว่า 5.5 ม. ไม่เริ่มโดดใหม่ (และกันการโดดทันทีที่ถอยออก)
          jumpCooldown = Math.max(jumpCooldown, 1.2);
        }
      } else if (jumpState === 'WARNING') {
        jumpTimer -= dt;
        const step = Math.ceil(jumpTimer * 3);
        if (step < jumpBeepStep && jumpTimer > 0.08) {
          jumpBeepStep = step;
          playSound('warn');
        }
        if (jumpTimer <= 0) {
          jumpState = 'JUMPING';
          jumpDuration = 1.35;
          jumpTimer = jumpDuration;
          jumpGrace = 0.12;
          playSound('splash');
          setStatus('🐟💥 ปลากระโดด!! ห้ามม้วนสายเด็ดขาด!', 'danger');
        }
      } else if (jumpState === 'JUMPING') {
        jumpTimer -= dt;
        jumpGrace -= dt;

        if (isReeling && jumpGrace <= 0) {
          if (state.buffs.shockLeader > 0) {
            state.buffs.shockLeader--;
            saveGame();
            updateHUD();
            stopReeling();
            lineTension = 45;
            jumpState = 'NONE';
            jumpCountInFight++;
            fishFatigue += FATIGUE_PER_JUMP * fatigueMult;
            jumpCooldown = getNextJumpCooldown(diff);
            playSound('splash');
            setStatus('🛡️ สายลีดเดอร์กันขาดช่วยชีวิตตอนปลาโดดไว้ได้! (-1 ชิ้น)', 'bite');
          } else {
            playSound('snap');
            resetToIdle('💥 สายเอ็นขาดทันที! ม้วนสายขณะปลากระโดด!');
            setStatus('💥 สายเอ็นขาดทันที! ห้ามม้วนสายตอนปลากระโดด!', 'danger');
            return;
          }
        }

        if (jumpTimer <= 0) {
          jumpState = 'NONE';
          jumpCountInFight++;
          fishFatigue += FATIGUE_PER_JUMP * fatigueMult;
          jumpCooldown = getNextJumpCooldown(diff);
          lineTension = Math.max(0, lineTension - 10);
          isFishThrashing = false;
          thrashTimer = 1.6;
          playSound('splash');
          setStatus('🌊 ปลาลงน้ำและเริ่มสงบ! ม้วนสายต่อได้เลย!');
        }
      }

      if (jumpState === 'NONE') {
        thrashTimer -= dt;
        if (thrashTimer <= 0) {
          isFishThrashing = !isFishThrashing;
          thrashTimer = isFishThrashing ? (1.1 + Math.random() * 1.2) : (1.4 + Math.random() * 1.6);
        }

        // Accumulate fatigue until threshold (โหมดยิ่งยาก ปลาจะยิ่งอึดเหนื่อยช้าลง)
        const fatigueGain = (FATIGUE_PER_SEC + (isFishThrashing ? FATIGUE_THRASH_SEC : 0) + (isReeling ? FATIGUE_REEL_SEC : 0)) * fatigueMult;
        fishFatigue += fatigueGain * dt;
        if (fishFatigue >= FATIGUE_THRESHOLD) {
          isFishExhausted = true;
          exhaustTimer = EXHAUST_DURATION;
          isFishThrashing = false;
          playSound('splash');
          setStatus('😵 ปลาหมดแรง 2 วิ! จังหวะนี้จะไม่โดดและไม่ว่ายหนี!', 'levelup');
        }
      }

      if (!isFishExhausted) {
        if (jumpState === 'WARNING') {
          moodEl.className = 'fish-mood mood-jump-warn';
          moodEl.textContent = `⚠️ เตรียมปลาโดด! ปล่อยมือเดี๋ยวนี้! (${Math.max(0, jumpTimer).toFixed(1)} วิ)`;
          btnReel.classList.add('jump-danger');
          btnReel.textContent = `✋ เตรียมหยุดม้วนสาย! (${Math.max(0, jumpTimer).toFixed(1)} วิ)`;
        } else if (jumpState === 'JUMPING') {
          moodEl.className = 'fish-mood mood-jump-active';
          moodEl.textContent = '🐟💥 ปลากระโดดกลางอากาศ!! ห้ามกดม้วนสาย!!';
          btnReel.classList.add('jump-danger');
          btnReel.textContent = '🚫 ห้ามกด!! ปลาโดดอยู่!';
        } else {
          btnReel.classList.remove('jump-danger');
          btnReel.textContent = '✊ กดค้างเพื่อม้วนสาย (HOLD)';
          if (isFishThrashing) {
            moodEl.className = 'fish-mood mood-thrash';
            moodEl.textContent = isEnraged ? '🔥 ใกล้ฝั่งแล้วปลาสะบัดสู้! ผ่อนมือ!' : '💢 กำลังสะบัดแรง! ผ่อนมือระวังสายขาด!';
          } else {
            moodEl.className = 'fish-mood mood-calm';
            moodEl.textContent = isEnraged ? '🌊 ใกล้ถึงฝั่งแล้ว! ม้วนสายปิดเกมเลย!' : '🌊 เริ่มออมแรง - กดค้างม้วนสายเลย!';
          }
        }

        if (isReeling && jumpState !== 'JUMPING') {
          tickAccumulator += dt;
          if (tickAccumulator > 0.09) {
            playSound('tick');
            tickAccumulator = 0;
          }
          const pullNet = gear.reelSpeed * (isFishThrashing ? 0.25 : 1.0) - (effStrength * 0.045);
          fishDistance -= Math.max(0.32, pullNet) * dt;

          const tensionGain = (isFishThrashing ? 42 : 14) * fishPowerRatio / gear.rodPower;
          lineTension += Math.max(6, tensionGain) * dt;
        } else if (jumpState === 'WARNING') {
          // ช่วงเตือนกำลังจะโดด: ปลามุ่งขึ้นผิวน้ำ ไม่ว่ายหนีถอยหลังทำลายระยะที่ดึงมาได้
          lineTension -= 24 * gear.rodPower * dt;
        } else if (jumpState !== 'JUMPING') {
          const swimAway = (isFishThrashing ? 2.0 : 0.65) * Math.min(1.6, fishPowerRatio);
          fishDistance += swimAway * dt;
          lineTension -= (isFishThrashing ? 12 : 30) * gear.rodPower * dt;
        } else {
          lineTension -= 18 * dt;
        }
      }
    }

    lineTension = Math.max(0, lineTension);

    const pctTension = Math.min(100, Math.round(lineTension));
    const pctDist = Math.min(100, Math.max(0, (fishDistance / maxFishDistance) * 100));
    document.getElementById('tensionBar').style.width = pctTension + '%';
    document.getElementById('tensionText').textContent = pctTension + '%';
    document.getElementById('distanceBar').style.width = pctDist + '%';
    document.getElementById('distanceText').textContent = Math.max(0, fishDistance).toFixed(1) + ' ม.';

    if (lineTension >= 100) {
      if (state.buffs.shockLeader > 0) {
        state.buffs.shockLeader--;
        saveGame();
        updateHUD();
        stopReeling();
        lineTension = 48;
        playSound('splash');
        setStatus('🛡️ สายลีดเดอร์รับแรงกระชากแทนไว้ได้! (-1 ชิ้น)', 'bite');
      } else {
        playSound('snap');
        resetToIdle('💥 สายเอ็นขาด! ลองผ่อนมือตอนสะบัด หรือตีบวก/อัพทักษะ!');
        setStatus('💥 สายเอ็นขาด! หลุดไปแล้ว', 'danger');
      }
    } else if (fishDistance >= maxFishDistance) {
      playSound('snap');
      resetToIdle('💨 ลากสายหนีหลุดไปแล้ว!');
      setStatus('💨 ลากสายหนีหลุดไปแล้ว!', 'danger');
    } else if (fishDistance <= 0) {
      catchSuccess();
    }
  }
}

function drawBoat(w, waterY) {
  const lv = state.boatLv || 0;
  ctx.save();
  const by = waterY + 4;

  if (lv === 0) {
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(w * 0.80, waterY - 4, w * 0.22, 22);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(w * 0.80, waterY - 6, w * 0.22, 5);
  } else if (lv === 1) {
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.moveTo(w * 0.76, by - 12);
    ctx.quadraticCurveTo(w * 0.85, by + 18, w * 0.99, by + 8);
    ctx.lineTo(w * 0.99, by - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(w * 0.82, by - 6, w * 0.14, 3);
  } else if (lv === 2) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(w * 0.74, by - 10);
    ctx.lineTo(w * 0.82, by + 12);
    ctx.lineTo(w * 0.99, by + 12);
    ctx.lineTo(w * 0.99, by - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(w * 0.83, by - 16, 28, 9);
  } else if (lv === 3) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(w * 0.72, by - 14);
    ctx.lineTo(w * 0.80, by + 14);
    ctx.lineTo(w * 0.99, by + 14);
    ctx.lineTo(w * 0.99, by - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(w * 0.84, by - 24, 45, 14);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w * 0.86, by - 20, 16, 6);
  } else if (lv === 4) {
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(w * 0.70, by - 18);
    ctx.lineTo(w * 0.79, by + 14);
    ctx.lineTo(w * 0.99, by + 14);
    ctx.lineTo(w * 0.99, by - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(w * 0.85, by - 46, 3, 30);
    ctx.beginPath();
    ctx.moveTo(w * 0.86, by - 44);
    ctx.lineTo(w * 0.77, by - 22);
    ctx.lineTo(w * 0.86, by - 20);
    ctx.fill();
  } else if (lv === 5) {
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(w * 0.88, by + 2, w * 0.14, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(w * 0.85, by - 22, 22, 14);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.arc(w * 0.82, by + 2, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.moveTo(w * 0.68, by - 20);
    ctx.lineTo(w * 0.78, by + 16);
    ctx.lineTo(w * 0.99, by + 16);
    ctx.lineTo(w * 0.99, by - 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(w * 0.84, by - 50, 4, 34);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(w * 0.86, by - 48);
    ctx.lineTo(w * 0.73, by - 24);
    ctx.lineTo(w * 0.86, by - 20);
    ctx.fill();
  }
  ctx.restore();
}

function renderScene() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const waterY = h * 0.38;
  const map = getMap();

  ctx.clearRect(0, 0, w, h);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, waterY);
  if (map.theme === 'central') {
    skyGrad.addColorStop(0, '#0f172a'); skyGrad.addColorStop(1, '#f97316');
  } else if (map.theme === 'north') {
    skyGrad.addColorStop(0, '#0e7490'); skyGrad.addColorStop(1, '#bae6fd');
  } else if (map.theme === 'west') {
    skyGrad.addColorStop(0, '#064e3b'); skyGrad.addColorStop(1, '#a7f3d0');
  } else if (map.theme === 'northeast') {
    skyGrad.addColorStop(0, '#7c2d12'); skyGrad.addColorStop(1, '#fde047');
  } else if (map.theme === 'east') {
    skyGrad.addColorStop(0, '#0369a1'); skyGrad.addColorStop(1, '#fef08a');
  } else {
    skyGrad.addColorStop(0, '#065f46'); skyGrad.addColorStop(1, '#6ee7b7');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, waterY);

  drawMapScenery(w, waterY, map.theme);

  const waterGrad = ctx.createLinearGradient(0, waterY, 0, h);
  if (map.theme === 'central') {
    waterGrad.addColorStop(0, '#78350f'); waterGrad.addColorStop(0.35, '#1e3a5f'); waterGrad.addColorStop(1, '#091426');
  } else if (map.theme === 'north') {
    waterGrad.addColorStop(0, '#0d9488'); waterGrad.addColorStop(1, '#042f2e');
  } else if (map.theme === 'west') {
    waterGrad.addColorStop(0, '#047857'); waterGrad.addColorStop(1, '#022c22');
  } else if (map.theme === 'northeast') {
    waterGrad.addColorStop(0, '#92400e'); waterGrad.addColorStop(0.45, '#1e293b'); waterGrad.addColorStop(1, '#090d16');
  } else if (map.theme === 'east') {
    waterGrad.addColorStop(0, '#0284c7'); waterGrad.addColorStop(1, '#082f49');
  } else {
    waterGrad.addColorStop(0, '#059669'); waterGrad.addColorStop(1, '#022c22');
  }
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, waterY, w, h - waterY);

  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.font = '11px Prompt';
  [0.25, 0.55, 0.85].forEach(r => {
    const dy = waterY + (h - waterY) * r;
    ctx.beginPath(); ctx.moveTo(0, dy); ctx.lineTo(w, dy); ctx.stroke();
    const depthLabel = (map.maxDepth * r).toFixed(1) + ' ม.';
    ctx.fillText(depthLabel, w - 45, dy - 4);
  });

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, waterY, w, h - waterY);
  ctx.clip();
  bubbles.forEach(b => {
    const fadeIn = Math.min(1, Math.max(0, (h - b.y) / 35));
    const fadeOut = Math.min(1, Math.max(0, (b.y - waterY) / 25));
    const alpha = 0.22 * fadeIn * fadeOut;
    if (alpha <= 0.01) return;
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  ctx.beginPath();
  ctx.moveTo(0, waterY);
  for (let x = 0; x <= w; x += 20) {
    const y = waterY + Math.sin(x * 0.025 + waveTime * 2.4) * 3.5;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, waterY + 12);
  ctx.lineTo(0, waterY + 12);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();

  drawBoat(w, waterY);

  const rodBaseX = w * 0.9;
  const rodBaseY = waterY + 10;
  const bend = gamePhase === 'FIGHTING' ? Math.min(48, lineTension * 0.48) : 6;
  const rodTipX = w * 0.74 - bend * 0.4;
  const rodTipY = waterY - 82 + bend;

  ctx.strokeStyle = state.rodPlus > 0 ? '#fde047' : (state.rodLv >= 4 ? '#f59e0b' : '#cbd5e1');
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(rodBaseX, rodBaseY);
  ctx.quadraticCurveTo(w * 0.82, waterY - 54, rodTipX, rodTipY);
  ctx.stroke();

  const targetX = w * 0.42;
  const targetY = waterY + (h - waterY) * lureDepthRatio;

  if (gamePhase === 'CASTING') {
    const cx = rodTipX + (targetX - rodTipX) * castProgress;
    const cy = rodTipY + (targetY - rodTipY) * castProgress - Math.sin(castProgress * Math.PI) * 68;
    drawLineAndLure(rodTipX, rodTipY, cx, cy);
  } else if (gamePhase === 'WAITING') {
    const bobY = targetY + Math.sin(waveTime * 3) * 3;
    drawLineAndLure(rodTipX, rodTipY, targetX, bobY);

    if (waitTimer < 1.2) {
      const sx = Math.min(targetX - 30, targetX - 130 + biteFishShadowX);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(sx, bobY + 4, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (gamePhase === 'FIGHTING' && activeFish) {
    const distRatio = Math.max(0.05, fishDistance / maxFishDistance);
    const fx = rodTipX - (rodTipX - w * 0.22) * distRatio;
    const safeBottomY = Math.max(waterY + 45, h - 148);
    const swimSpan = Math.max(25, safeBottomY - (waterY + 22));
    const motionOffset = isFishExhausted
      ? Math.sin(waveTime * 2) * 2
      : (isFishThrashing ? Math.sin(waveTime * 28) * 9 : Math.sin(waveTime * 4) * 4);
    let fy = (waterY + 22) + swimSpan * Math.min(0.95, Math.max(0.1, lureDepthRatio)) + motionOffset;
    let fishAngle = isFishExhausted ? 0.02 : (isFishThrashing ? -0.22 : 0.08);

    if (jumpState === 'WARNING') {
      const prepProgress = 1 - Math.max(0, jumpTimer) / jumpWarnTotal;
      fy = fy * (1 - prepProgress * 0.55) + (waterY + 18) * (prepProgress * 0.55);

      ctx.save();
      ctx.strokeStyle = `rgba(251, 191, 36, ${0.5 + Math.sin(waveTime * 20) * 0.4})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(fx, waterY + 4, 24 + prepProgress * 18, 8 + prepProgress * 5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 20px Prompt';
      ctx.textAlign = 'center';
      ctx.fillText(`⚠️ ${Math.max(0, jumpTimer).toFixed(1)}s`, fx, waterY - 12);
      ctx.restore();
    } else if (jumpState === 'JUMPING') {
      const p = 1 - Math.max(0, jumpTimer) / jumpDuration;
      const maxJumpH = Math.min(115, Math.max(58, waterY - 52));
      const arcHeight = Math.sin(p * Math.PI) * maxJumpH;
      fy = waterY + 10 - arcHeight;
      fishAngle = Math.cos(p * Math.PI) * -0.65;

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      for (let i = -2; i <= 2; i++) {
        const dropX = fx + i * 11 + Math.sin(waveTime * 15 + i) * 4;
        const dropY = waterY - Math.abs(Math.sin(waveTime * 18 + i)) * 24;
        ctx.beginPath();
        ctx.arc(dropX, dropY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.strokeStyle = jumpState === 'JUMPING'
      ? '#ef4444'
      : (isFishExhausted ? '#38bdf8' : (lineTension > 75 ? '#ef4444' : 'rgba(255,255,255,0.75)'));
    ctx.lineWidth = (jumpState === 'JUMPING' || lineTension > 75) ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(rodTipX, rodTipY);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    if (isFishThrashing && jumpState === 'NONE' && !isFishExhausted) {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(fx, fy, 18 + Math.sin(waveTime * 20) * 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(fx, fy);
    if (isMythicFight) {
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 18;
      ctx.fillStyle = 'rgba(88, 28, 135, 0.92)';
    } else if (isApexFight) {
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 14;
      ctx.fillStyle = 'rgba(180, 83, 9, 0.88)';
    } else {
      ctx.fillStyle = jumpState === 'JUMPING' ? '#0f172a' : 'rgba(2, 6, 23, 0.58)';
    }
    ctx.rotate(fishAngle);
    ctx.beginPath();
    ctx.ellipse(0, 0, isMythicFight ? 30 : (isApexFight ? 27 : 24), isMythicFight ? 13 : (isApexFight ? 12 : 10), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20, 0); ctx.lineTo(-34, -10); ctx.lineTo(-34, 10); ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (isFishExhausted) {
      ctx.save();
      ctx.font = '16px Prompt';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(`💫 ${Math.max(0, exhaustTimer).toFixed(1)}s`, fx, fy - 20);
      ctx.restore();
    }
  }
}

function drawLineAndLure(x1, y1, x2, y2) {
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(x2, y2, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(x2 + 4, y2 + 4, 3.5, 0, Math.PI * 2); ctx.fill();
}

function drawMapScenery(w, waterY, theme) {
  ctx.save();
  if (theme === 'central') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(w * 0.12, waterY - 40, 16, 40);
    ctx.beginPath(); ctx.moveTo(w * 0.12 - 4, waterY - 40); ctx.lineTo(w * 0.12 + 8, waterY - 75); ctx.lineTo(w * 0.12 + 20, waterY - 40); ctx.fill();
    ctx.fillRect(w * 0.35, waterY - 46, 26, 46);
    ctx.fillRect(w * 0.42, waterY - 62, 22, 62);
  } else if (theme === 'north') {
    ctx.fillStyle = '#115e59';
    ctx.beginPath();
    ctx.moveTo(0, waterY); ctx.lineTo(w * 0.22, waterY - 65); ctx.lineTo(w * 0.48, waterY - 18);
    ctx.lineTo(w * 0.72, waterY - 58); ctx.lineTo(w, waterY); ctx.fill();
  } else if (theme === 'west') {
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.quadraticCurveTo(w * 0.25, waterY - 55, w * 0.55, waterY);
    ctx.quadraticCurveTo(w * 0.8, waterY - 38, w, waterY);
    ctx.fill();
  } else if (theme === 'northeast') {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.65)';
    ctx.beginPath(); ctx.arc(w * 0.5, waterY - 22, 28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(69, 26, 3, 0.65)';
    ctx.fillRect(0, waterY - 8, w * 0.6, 8);
  } else if (theme === 'east') {
    ctx.fillStyle = 'rgba(253, 224, 71, 0.75)';
    ctx.beginPath(); ctx.arc(w * 0.25, waterY - 38, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.1, waterY - 52, 13, 52);
  } else {
    ctx.fillStyle = '#064e3b';
    ctx.beginPath();
    ctx.moveTo(0, waterY);
    ctx.lineTo(w * 0.12, waterY - 85); ctx.lineTo(w * 0.28, waterY - 22);
    ctx.lineTo(w * 0.45, waterY - 100); ctx.lineTo(w * 0.65, waterY - 14);
    ctx.lineTo(w * 0.85, waterY - 70); ctx.lineTo(w, waterY);
    ctx.fill();
  }
  ctx.restore();
}