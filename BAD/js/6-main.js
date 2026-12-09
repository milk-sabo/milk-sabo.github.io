/* 8. CANVAS LOOP */
function spawnParticles(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    anim.particles.push({
      x, y, vx:(Math.random() - 0.5) * 5, vy:(Math.random() - 0.8) * 5,
      life:22 + Math.random() * 14, color, size:3 + Math.floor(Math.random() * 3)
    });
  }
}
function spawnFloat(x, y, text, color) { anim.floats.push({ x, y, text, color, life:45 }); }

function renderCanvas() {
  const cvs = document.getElementById('battleCanvas');
  const ctx = cvs.getContext('2d');
  const W = cvs.width, H = cvs.height;
  anim.tick++;

  const biome = BIOMES.find(b => state.floor <= b.max) || BIOMES[3];

  ctx.fillStyle = biome.sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = biome.wall;
  ctx.fillRect(0, 40, W, 145);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let row = 45; row < 180; row += 18) {
    const offset = (row % 36 === 0) ? 0 : 18;
    for (let col = -18 + offset; col < W; col += 36) ctx.fillRect(col, row, 32, 14);
  }

  [85, 240, 395].forEach(tx => {
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(tx - 2, 90, 4, 16);
    const flicker = (Math.sin(anim.tick * 0.25 + tx) > 0) ? 2 : 0;
    ctx.fillStyle = '#f97316';
    ctx.fillRect(tx - 4, 80 - flicker, 8, 10 + flicker);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tx - 2, 83 - flicker, 4, 5);
  });

  ctx.fillStyle = biome.floor;
  ctx.fillRect(0, 185, W, H - 185);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 185, W, 5);
  for (let x = 0; x < W; x += 32) ctx.fillRect(x, 185, 2, H - 185);

  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(92 + anim.heroXOffset, 206, 66, 10);

  const bobH = Math.round(Math.sin(anim.tick * 0.1) * 2);
  const hx = 90 + anim.heroXOffset;
  const hy = 132 + bobH;
  const hTint = anim.heroFlash > 0 ? '#ffffff' : null;
  if (anim.heroFlash > 0) anim.heroFlash--;

  if (state.hero) {
    drawHeroSprite(ctx, state.hero.classes, hx, hy, 4.5, hTint, anim.tick);
    const wIcon = WEAPON_ICONS[state.hero.weapon.icon] || WEAPON_ICONS.rusty;
    drawPixelGrid(ctx, wIcon.g, wIcon.pal, hx + 52, hy + 18, 3.5, false, hTint);

    const skCount = state.hero.status.skeleton || 0;
    for (let s = 0; s < Math.min(3, skCount); s++) {
      const sx = hx - 22 - s * 20;
      const sy = 164 + Math.round(Math.sin(anim.tick * 0.14 + s) * 2);
      drawPixelGrid(ctx, SPRITES.skeleton.grid, SPRITES.skeleton.pal, sx, sy, 2.1, false);
    }

    if (state.hero.status.shield > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(hx - 4, hy - 3, 80, 78);
    }
    if (state.hero.status.guard) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.strokeRect(hx - 7, hy - 6, 86, 84);
    }
  }

  const e = state.enemy;
  if (e && e.hp > 0) {
    const sp = SPRITES[e.sprite] || SPRITES.slime;
    const scale = e.isFinalBoss ? 6.2 : (e.isBoss ? 5.5 : 4.5);
    const bobE = Math.round(Math.cos(anim.tick * 0.09) * 2);
    const ex = (e.isBoss ? 315 : 325) + anim.enemyXOffset;
    const ey = (e.isFinalBoss ? 105 : (e.isBoss ? 116 : 132)) + bobE;
    const eTint = anim.enemyFlash > 0 ? '#ffffff' : null;
    if (anim.enemyFlash > 0) anim.enemyFlash--;

    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(ex + 6, 206, 14 * scale, 10);
    drawPixelGrid(ctx, sp.grid, sp.pal, ex, ey, scale, true, eTint);
  }

  for (let i = anim.particles.length - 1; i >= 0; i--) {
    const p = anim.particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.18; p.life--;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    if (p.life <= 0) anim.particles.splice(i, 1);
  }

  ctx.font = 'bold 13px "Noto Sans Thai", monospace';
  ctx.textAlign = 'center';
  for (let i = anim.floats.length - 1; i >= 0; i--) {
    const f = anim.floats[i];
    f.y -= 0.7; f.life--;
    ctx.fillStyle = '#000';
    ctx.fillText(f.text, f.x + 1, f.y + 1);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    if (f.life <= 0) anim.floats.splice(i, 1);
  }

  requestAnimationFrame(renderCanvas);
}

/* 9. CONTROLS */
document.getElementById('btnSound').onclick = function () {
  soundEnabled = !soundEnabled;
  this.textContent = soundEnabled ? '🔊 เสียง: เปิด' : '🔇 เสียง: ปิด';
};
document.getElementById('btnRestart').onclick = () => startNewGame();
document.getElementById('btnHelp').onclick = () => document.getElementById('helpModal').classList.add('active');
function closeHelp() { document.getElementById('helpModal').classList.remove('active'); }

window.addEventListener('keydown', (ev) => {
  const idx = parseInt(ev.key, 10) - 1;
  if (idx >= 0 && idx < SKILLS.length) playerAction(SKILLS[idx].id);
});

startNewGame();
requestAnimationFrame(renderCanvas);