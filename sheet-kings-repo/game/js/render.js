// render.js — arena, pebbled ice, house, stones, trails, sweepers, HUD.
window.Curling = window.Curling || {};
Curling.Render = (function () {
  const C = Curling.Config;
  let ice = null;
  function makeIce() {
    ice = document.createElement('canvas'); ice.width = C.W; ice.height = C.H;
    const g = ice.getContext('2d');
    const grad = g.createLinearGradient(0, C.sheet.top, 0, C.sheet.bottom);
    grad.addColorStop(0, '#dceefb'); grad.addColorStop(0.5, '#f4faff'); grad.addColorStop(1, '#cfe6f7');
    g.fillStyle = grad; g.fillRect(C.sheet.left, C.sheet.top, C.sheet.right - C.sheet.left, C.sheet.bottom - C.sheet.top);
    // Pebbled ice speckle + skate scratches
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.5})`;
      g.fillRect(C.sheet.left + Math.random() * (C.sheet.right - C.sheet.left),
                 C.sheet.top + Math.random() * (C.sheet.bottom - C.sheet.top), 2, 2);
    }
    g.strokeStyle = 'rgba(140,180,215,0.35)'; g.lineWidth = 1;
    for (let i = 0; i < 130; i++) {
      const x = C.sheet.left + Math.random() * 1100, y = C.sheet.top + Math.random() * 480;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + Math.random() * 130, y + (Math.random() - 0.5) * 8); g.stroke();
    }
    // House rings
    const ringCols = ['#1c5fa8', '#ffffff', '#c8102e', '#ffffff'];
    C.rings.forEach((r, i) => {
      g.beginPath(); g.arc(C.houseX, C.houseY, r, 0, 6.29);
      g.fillStyle = ringCols[i]; g.fill();
      g.strokeStyle = 'rgba(20,50,90,0.55)'; g.lineWidth = 2; g.stroke();
    });
    g.beginPath(); g.arc(C.houseX, C.houseY, 4, 0, 6.29); g.fillStyle = '#123'; g.fill();
    // Lines
    const line = (x, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []);
      g.beginPath(); g.moveTo(x, C.sheet.top); g.lineTo(x, C.sheet.bottom); g.stroke(); g.setLineDash([]); };
    line(C.nearHogX, '#c8102e', 7); line(C.farHogX, '#c8102e', 7);
    line(C.teeX, 'rgba(20,50,90,0.7)', 3); line(C.backX, 'rgba(20,50,90,0.7)', 3);
    g.strokeStyle = 'rgba(20,50,90,0.45)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(C.sheet.left, C.centerY); g.lineTo(C.sheet.right, C.centerY); g.stroke();
    // Hack
    g.fillStyle = '#24384f'; g.fillRect(C.hackX - 26, C.centerY - 22, 10, 44);
    g.fillStyle = '#5b7a99'; g.fillRect(C.hackX - 16, C.centerY - 22, 4, 44);
    // Labels
    g.fillStyle = 'rgba(18,48,84,0.85)'; g.font = 'bold 17px Georgia'; g.textAlign = 'center';
    g.fillText('HOG LINE', C.farHogX, C.sheet.top + 24);
    g.fillText('HOG LINE', C.nearHogX, C.sheet.bottom - 12);
    g.fillText('TEE LINE', C.teeX, C.sheet.bottom - 12);
    g.fillText('BACK LINE', C.backX, C.sheet.top + 24);
    g.fillText('THE HOUSE', C.houseX, C.houseY - C.rings[0] - 12);
    g.font = 'italic 15px Georgia'; g.fillText('free guard zone', (C.farHogX + C.houseX) / 2 + 6, C.sheet.bottom - 12);
    g.strokeStyle = '#7fa8c9'; g.lineWidth = 3;
    g.strokeRect(C.sheet.left, C.sheet.top, C.sheet.right - C.sheet.left, C.sheet.bottom - C.sheet.top);
  }
  function stone(g, s, ghost) {
    g.save(); if (ghost) g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(s.x + 4, s.y + 6, C.stoneR, C.stoneR * 0.82, 0, 0, 6.29);
    g.fillStyle = 'rgba(30,60,100,0.35)'; g.fill();
    const grad = g.createRadialGradient(s.x - 6, s.y - 7, 3, s.x, s.y, C.stoneR);
    grad.addColorStop(0, '#f2f5f8'); grad.addColorStop(0.65, '#aeb9c4'); grad.addColorStop(1, '#6e7c8a');
    g.beginPath(); g.arc(s.x, s.y, C.stoneR, 0, 6.29); g.fillStyle = grad; g.fill();
    g.strokeStyle = '#43536a'; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.arc(s.x, s.y, C.stoneR * 0.62, 0, 6.29);
    g.fillStyle = C.teams[s.team].color; g.fill();
    g.save(); g.translate(s.x, s.y); g.rotate(s.angle);
    g.fillStyle = C.teams[s.team].light;
    g.beginPath(); g.roundRect(-11, -3.4, 22, 6.8, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(6, -3.4, 4, 6.8);
    g.restore(); g.restore();
  }
  function sweeper(g, x, y, team, phase, flip) {
    g.save(); g.translate(x, y); if (flip) g.scale(1, -1);
    g.strokeStyle = '#20344c'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-6, 20); g.moveTo(0, 0); g.lineTo(9, 19); g.stroke(); // legs
    g.strokeStyle = C.teams[team].color; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(13, -17); g.stroke();                                 // torso lean
    g.beginPath(); g.arc(17, -23, 7, 0, 6.29); g.fillStyle = '#f0c8a0'; g.fill();                  // head
    const bx = 34 + Math.sin(phase) * 13;
    g.strokeStyle = '#8a6a3b'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(13, -14); g.lineTo(bx, 17); g.stroke();                                // broom shaft
    g.fillStyle = C.teams[team].light; g.fillRect(bx - 11, 16, 22, 7);                             // broom head
    g.restore();
  }
  function draw(g, st) {
    if (!ice) makeIce();
    // Arena backdrop + crowd
    const bg = g.createLinearGradient(0, 0, 0, C.H);
    bg.addColorStop(0, '#0d2138'); bg.addColorStop(1, '#081426');
    g.fillStyle = bg; g.fillRect(0, 0, C.W, C.H);
    for (let i = 0; i < 700; i++) {
      const y = Math.random() < 0.5 ? 62 + Math.random() * 34 : 622 + Math.random() * 30;
      g.fillStyle = `hsl(${Math.random() * 360},45%,${38 + Math.random() * 30}%)`;
      g.beginPath(); g.arc(30 + Math.random() * 1220, y, 3.4, 0, 6.29); g.fill();
    }
    g.drawImage(ice, 0, 0);
    // Trails
    for (const s of st.stones) {
      if (s.trail.length < 2) continue;
      g.strokeStyle = C.teams[s.team].color + '55'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(s.trail[0].x, s.trail[0].y);
      s.trail.forEach(p => g.lineTo(p.x, p.y)); g.stroke();
    }
    // Aim preview: predicted curl path
    if (st.preview && st.preview.length > 1) {
      g.strokeStyle = 'rgba(200,16,46,0.75)'; g.lineWidth = 3; g.setLineDash([2, 11]); g.lineCap = 'round';
      g.beginPath(); g.moveTo(st.preview[0].x, st.preview[0].y);
      st.preview.forEach(p => g.lineTo(p.x, p.y)); g.stroke(); g.setLineDash([]);
      const end = st.preview[st.preview.length - 1];
      stone(g, { x: end.x, y: end.y, team: st.turn, angle: 0 }, true);
    }
    st.stones.filter(s => s.alive).sort((a, b) => a.y - b.y).forEach(s => stone(g, s));
    // Sweepers beside the active stone
    if (st.active && st.active.alive && Curling.Physics.speed(st.active) > 25) {
      const a = st.active, ph = st.time * 16;
      sweeper(g, a.x - 44, a.y - 34, a.team, ph, false);
      sweeper(g, a.x - 44, a.y + 34, a.team, ph + 2.4, true);
      if (st.sweeping) for (let i = 0; i < 7; i++) {
        g.fillStyle = 'rgba(255,255,255,0.9)';
        g.beginPath(); g.arc(a.x + 18 + Math.random() * 34, a.y + (Math.random() - 0.5) * 56, 2.4, 0, 6.29); g.fill();
      }
    }
    // Particles
    for (const p of st.particles) {
      g.fillStyle = `rgba(255,255,255,${Math.max(0, p.life)})`;
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.29); g.fill();
    }
    hud(g, st);
    if (st.banner) banner(g, st.banner, st.bannerSub);
  }
  function hud(g, st) {
    g.fillStyle = 'rgba(8,22,40,0.92)'; g.beginPath(); g.roundRect(46, 8, 1188, 52, 12); g.fill();
    g.strokeStyle = '#3d6ea5'; g.lineWidth = 1.5; g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#ffd23e'; g.font = 'bold 27px Georgia';
    g.fillText('🥌 SHEET KINGS', 64, 43);
    g.font = 'bold 21px Georgia';
    C.teams.forEach((t, i) => {
      const x = 400 + i * 300;
      g.fillStyle = t.light;
      g.fillText(`${t.name} ${st.score[i]}`, x, 42);
      if (st.hammer === i) { g.fillStyle = '#fff'; g.font = '19px Georgia'; g.fillText('🔨 HAMMER', x + 118, 42); g.font = 'bold 21px Georgia'; }
      // stones remaining pips
      for (let k = 0; k < C.stonesPerTeam; k++) {
        g.beginPath(); g.arc(x + 8 + k * 17, 53, 6, 0, 6.29);
        g.fillStyle = k < st.thrown[i] ? t.color : 'rgba(255,255,255,0.18)'; g.fill();
      }
    });
    g.fillStyle = '#eaf4ff'; g.font = 'bold 21px Georgia'; g.textAlign = 'right';
    g.fillText(`END ${Math.min(st.end, st.ends)} / ${st.ends}`, 1216, 42);
    // Message bar
    g.fillStyle = 'rgba(8,22,40,0.88)'; g.beginPath(); g.roundRect(46, 652, 1188, 56, 12); g.fill();
    g.strokeStyle = '#3d6ea5'; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'bold 24px Georgia';
    g.fillText(st.message || '', 640, 688);
    // Power meter while aiming
    if (st.phase === 'aim') {
      const p = st.aimPower / 620;
      g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.roundRect(440, 578, 400, 16, 8); g.fill();
      const pg = g.createLinearGradient(440, 0, 840, 0);
      pg.addColorStop(0, '#37c978'); pg.addColorStop(0.62, '#ffd23e'); pg.addColorStop(1, '#c8102e');
      g.fillStyle = pg; g.beginPath(); g.roundRect(440, 578, 400 * Math.min(1, p), 16, 8); g.fill();
      g.fillStyle = '#123'; g.font = 'bold 13px Georgia';
      g.fillText('DRAW        HIT        TAKE-OUT', 640, 591);
      g.fillStyle = '#123a5c'; g.font = 'bold 18px Georgia';
      g.fillText(`CURL ${st.curl < 0 ? '◀ IN-TURN' : st.curl > 0 ? 'OUT-TURN ▶' : 'STRAIGHT'}  (A/D)`, 640, 570);
    }
    if (st.sweeping && st.phase === 'sliding') {
      g.fillStyle = '#ffd23e'; g.font = 'bold 30px Georgia'; g.textAlign = 'center';
      g.fillText('🧹 SWEEP! SWEEP!', 640, 140);
    }
  }
  function banner(g, title, sub) {
    g.fillStyle = 'rgba(6,16,30,0.72)'; g.fillRect(0, 0, C.W, C.H);
    g.textAlign = 'center';
    g.fillStyle = '#ffd23e'; g.font = 'bold 72px Georgia';
    g.shadowColor = 'rgba(0,0,0,0.8)'; g.shadowBlur = 18;
    g.fillText(title, 640, 330);
    g.shadowBlur = 0; g.fillStyle = '#fff'; g.font = '30px Georgia';
    (sub || '').split('\n').forEach((ln, i) => g.fillText(ln, 640, 392 + i * 42));
  }
  return { draw };
})();
