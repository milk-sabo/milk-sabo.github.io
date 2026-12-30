/* Party Blitz extras: BGM + เลือกด่าน — โหลดต่อจากสคริปต์หลัก */
(() => {
  const isHost = !document.getElementById('host-app').classList.contains('hidden');

  /* มือถือ: รองรับการกลับล็อบบี้ */
  const baseHostMsg = handleHostMessage;
  handleHostMessage = msg => {
    if (msg && msg.type === 'TO_LOBBY') showMobileScreen('m-lobby');
    else baseHostMsg(msg);
  };
  if (!isHost) return;

  /* ---------- BGM (สังเคราะห์ด้วย Web Audio ไม่ต้องมีไฟล์เพลง) ---------- */
  // root = โน้ตเบสแต่ละห้อง (MIDI), step = ความยาวโน้ตเขบ็ต (วินาที)
  const TRACKS = {
    lobby: { step: 0.24, root: [48, 45, 41, 43], arp: [0, 7, 12, 16, 19, 16, 12, 7], drum: false },
    game:  { step: 0.16, root: [45, 45, 48, 43], arp: [12, 19, 24, 19, 15, 19, 24, 27], drum: true },
    quiz:  { step: 0.30, root: [50, 46, 48, 45], arp: [12, 0, 19, 0, 15, 0, 19, 0], drum: false },
    win:   { step: 0.19, root: [48, 53, 55, 48], arp: [12, 16, 19, 24, 19, 16, 19, 24], drum: true }
  };
  let mode = 'lobby', beat = 0, nextAt = 0, musicOn = true;

  const freq = m => 440 * Math.pow(2, (m - 69) / 12);

  function note(f, at, dur, type, vol) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(at);
    o.stop(at + dur);
  }

  setInterval(() => {
    const t = TRACKS[mode];
    if (!audioCtx || !t || !musicOn || !soundEnabled) return;
    if (nextAt < audioCtx.currentTime) nextAt = audioCtx.currentTime + 0.05;
    while (nextAt < audioCtx.currentTime + 0.2) {
      const i = beat % 8;
      const root = t.root[Math.floor(beat / 8) % t.root.length];
      if (t.arp[i]) note(freq(root + 12 + t.arp[i]), nextAt, t.step * 0.9, 'triangle', 0.035);
      if (i % 4 === 0) note(freq(root), nextAt, t.step * 3, 'sine', 0.09);
      if (t.drum && i % 2 === 0) note(i % 4 ? 180 : 80, nextAt, 0.09, 'square', 0.025);
      nextAt += t.step;
      beat++;
    }
  }, 50);

  // เบราว์เซอร์ให้เสียงเล่นได้หลังมีการคลิก/กดครั้งแรกเท่านั้น
  const unlock = () => {
    if (!audioCtx) audioCtx = new AudioCtx();
    audioCtx.resume();
  };
  document.addEventListener('pointerdown', unlock);
  document.addEventListener('keydown', unlock);

  // ด่าน 3 และช่วงนับถอยหลังเงียบ (จังหวะเพลงจะช่วยให้นับเวลาได้)
  const MODES = {
    'host-lobby': 'lobby', 'host-g1': 'game', 'host-g2': 'game', 'host-g4': 'game',
    'host-g5': 'quiz', 'host-summary': 'lobby', 'host-final': 'win'
  };
  const baseShow = showHostScreen;
  showHostScreen = id => {
    baseShow(id);
    if (mode !== MODES[id]) { mode = MODES[id]; beat = 0; }
  };

  const bgmBtn = document.createElement('button');
  bgmBtn.className = 'btn btn-ghost';
  bgmBtn.style.cssText = 'padding:8px 14px;font-size:.9rem';
  bgmBtn.textContent = '🎵 เพลง: เปิด';
  bgmBtn.onclick = () => {
    musicOn = !musicOn;
    bgmBtn.textContent = musicOn ? '🎵 เพลง: เปิด' : '🎵 เพลง: ปิด';
  };
  document.getElementById('btn-sound').before(bgmBtn);

  /* ---------- เลือกด่าน ---------- */
  let queue = GAMES.map((_, i) => i);

  const picker = document.createElement('div');
  picker.innerHTML = '<div style="font-weight:700;margin:16px 0 8px">🎯 เลือกด่านที่จะเล่น (กดเพื่อเปิด/ปิด)</div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px"></div>';
  GAMES.forEach((g, i) => {
    const b = document.createElement('button');
    const paint = () => {
      const on = queue.includes(i);
      b.className = 'btn ' + (on ? 'btn-green' : 'btn-ghost');
      b.textContent = (on ? '✅ ' : '⬜ ') + g.title;
    };
    b.style.cssText = 'padding:8px 12px;font-size:.88rem';
    b.onclick = () => {
      queue = queue.includes(i) ? queue.filter(x => x !== i) : [...queue, i].sort((a, c) => a - c);
      paint();
      refreshStart();
    };
    paint();
    picker.lastChild.appendChild(b);
  });
  document.getElementById('players-grid').before(picker);

  const startBtn = document.getElementById('btn-start-party');
  const refreshStart = () => { startBtn.disabled = !players.length || !queue.length; };
  const baseRender = renderLobbyPlayers;
  renderLobbyPlayers = () => { baseRender(); refreshStart(); };

  startParty = () => {
    if (!queue.length || !players.length) return;
    players.forEach(p => { p.totalScore = 0; p.stageScore = 0; });
    beginCountdownForGame(queue[0]);
  };

  const baseBroadcast = broadcast;
  broadcast = msg => baseBroadcast(msg.type === 'COUNTDOWN'
    ? { ...msg, gameIndex: queue.indexOf(msg.gameIndex), totalGames: queue.length }
    : msg);

  const label = () => `${queue.indexOf(currentGameIndex) + 1} / ${queue.length}`;
  const isLast = () => currentGameIndex === queue[queue.length - 1];

  const baseCountdown = beginCountdownForGame;
  beginCountdownForGame = i => {
    baseCountdown(i);
    document.getElementById('cd-stage-badge').textContent = 'ลำดับที่ ' + label();
  };

  const baseSummary = showStageSummary;
  showStageSummary = title => {
    baseSummary(title);
    document.getElementById('sum-badge').textContent = 'สรุปคะแนนหลังจบลำดับที่ ' + label();
    document.getElementById('btn-next-stage').textContent =
      isLast() ? '🏆 ดูผลการตัดสินแชมป์เปี้ยน!' : '⏭️ เข้าสู่ด่านถัดไป (นับถอยหลัง 5 วิ)';
  };

  proceedNextStage = () => {
    clearAllTimers();
    if (isLast()) showFinalPodium();
    else beginCountdownForGame(queue[queue.indexOf(currentGameIndex) + 1]);
  };

  /* ปุ่มกลับล็อบบี้: ผู้เล่นไม่หลุด เลือกด่านใหม่ได้ */
  const back = document.querySelector('#host-final .btn-ghost');
  back.textContent = '🎯 เลือกด่านใหม่';
  back.onclick = () => {
    clearAllTimers();
    stopConfetti();
    hostState = 'LOBBY';
    showHostScreen('host-lobby');
    renderLobbyPlayers();
    broadcast({ type: 'TO_LOBBY' });
  };
})();
