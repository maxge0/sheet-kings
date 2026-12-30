// game.js — match flow: ends, turns, hammer, hog-line & guard rules, scoring.
window.Curling = window.Curling || {};
(function () {
  const C = Curling.Config, P = Curling.Physics;
  const canvas = document.getElementById('game'), g = canvas.getContext('2d');
  const st = {
    stones: [], score: [0, 0], end: 1, ends: 4, hammer: 0, turn: 0,
    thrown: [8, 8], phase: 'aim', active: null, sweeping: false,
    aimAngle: 0, aimPower: 330, curl: -0.7, preview: null, particles: [],
    message: '', banner: null, bannerSub: '', time: 0, snapshot: null, shotNo: 0
  };
  Curling.onCollision = (x, y, v) => {
    for (let i = 0; i < Math.min(16, v / 14); i++)
      st.particles.push({ x, y, vx: (Math.random() - 0.5) * 190, vy: (Math.random() - 0.5) * 190,
                          r: 1.6 + Math.random() * 2.6, life: 0.9 });
  };
  function reset(ends) {
    st.ends = ends || st.ends; st.score = [0, 0]; st.end = 1; st.hammer = 0;
    st.banner = null; startEnd();
  }
  function startEnd() {
    st.stones = []; st.thrown = [8, 8]; st.shotNo = 0;
    st.turn = 1 - st.hammer;   // hammer team throws last
    nextTurn();
  }
  function nextTurn() {
    st.active = null; st.preview = null;
    if (st.thrown[0] === 0 && st.thrown[1] === 0) return scoreEnd();
    st.message = st.turn === 0
      ? `Your stone — drag back & release. ${st.hammer === 0 ? 'You hold the 🔨 hammer.' : ''}`
      : 'CPU skip is reading the house…';
    st.phase = st.turn === 0 ? 'aim' : 'aiWait';
    st.aiTimer = 1.15;
    if (st.turn === 0) { st.aimAngle = 0; st.aimPower = 330; }
  }
  function deliver(angle, power, spin) {
    const s = P.makeStone(st.turn, C.hackX, C.centerY);
    s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power;
    s.spin = spin; s.delivered = true;
    st.snapshot = st.stones.map(o => ({ ...o, trail: [] }));
    st.stones.push(s); st.active = s; st.thrown[st.turn]--; st.shotNo++;
    st.phase = 'sliding'; st.preview = null;
    st.message = st.turn === 0 ? 'Stone away! Hold SPACE / mouse to SWEEP 🧹' : st.aiCall || 'CPU delivers…';
  }
  function settle() {
    const s = st.active;
    // Hog-line rule: untouched stone stopping short of far hog is removed.
    if (s && s.alive && !s.touched && s.x < C.farHogX) {
      s.alive = false; st.message = 'Hogged! Stone removed — it never crossed the hog line.';
    }
    // Free-guard-zone: before the 6th stone, removing an opponent guard
    // restores the guard and removes the shooter.
    if (st.shotNo <= 5 && st.snapshot) {
      const guardGone = st.snapshot.some(o => o.alive && o.team !== s.team &&
        o.x > C.farHogX && Math.hypot(o.x - C.houseX, o.y - C.houseY) > C.rings[0] &&
        !st.stones.some(n => n.alive && n.team === o.team &&
          Math.hypot(n.x - o.x, n.y - o.y) < 4));
      if (guardGone) {
        st.stones = st.snapshot; st.message = 'Free guard zone! Guard restored, shooter removed.';
      }
    }
    st.stones.forEach(o => { o.trail = []; });
    st.turn = 1 - st.turn;
    if (st.thrown[st.turn] === 0) st.turn = 1 - st.turn;
    setTimeout(nextTurn, st.message.includes('Hogged') || st.message.includes('guard') ? 1500 : 450);
    st.phase = 'settle';
  }
  function scoreEnd() {
    const inHouse = st.stones.filter(s => s.alive &&
      Math.hypot(s.x - C.houseX, s.y - C.houseY) < C.rings[0] + C.stoneR)
      .sort((a, b) => Math.hypot(a.x - C.houseX, a.y - C.houseY) -
                      Math.hypot(b.x - C.houseX, b.y - C.houseY));
    let pts = 0, winner = -1;
    if (inHouse.length) {
      winner = inHouse[0].team;
      const foeBest = inHouse.find(s => s.team !== winner);
      const foeDist = foeBest ? Math.hypot(foeBest.x - C.houseX, foeBest.y - C.houseY) : 1e9;
      pts = inHouse.filter(s => s.team === winner &&
        Math.hypot(s.x - C.houseX, s.y - C.houseY) < foeDist).length;
      st.score[winner] += pts;
      st.hammer = 1 - winner;               // scored-against team gets hammer
    }
    st.phase = 'banner';
    if (st.end >= st.ends) {
      const w = st.score[0] === st.score[1] ? -1 : (st.score[0] > st.score[1] ? 0 : 1);
      st.banner = w === -1 ? '🤝 TIED MATCH' : (w === 0 ? '🏆 YOU WIN!' : 'CPU WINS');
      st.bannerSub = `Final score  YOU ${st.score[0]} — ${st.score[1]} CPU\nClick “New match” to play again`;
      if (w === 0) Curling.Audio.cheer();
    } else {
      st.banner = pts ? `${C.teams[winner].name} SCORE ${pts}!` : 'BLANK END';
      st.bannerSub = `End ${st.end} done · YOU ${st.score[0]} — ${st.score[1]} CPU\n` +
                     `🔨 Hammer: ${C.teams[st.hammer].name} · next end starting…`;
      if (winner === 0 && pts >= 2) Curling.Audio.cheer();
      setTimeout(() => { st.banner = null; st.end++; startEnd(); }, 3400);
    }
    st.message = 'End complete.';
  }
  function previewPath() {
    // Simulate the delivery on a clone to draw the predicted curl line.
    const sim = st.stones.filter(s => s.alive).map(o => ({ ...o, trail: [] }));
    const s = P.makeStone(st.turn, C.hackX, C.centerY);
    s.vx = Math.cos(st.aimAngle) * st.aimPower; s.vy = Math.sin(st.aimAngle) * st.aimPower;
    s.spin = st.curl; sim.push(s);
    const pts = [{ x: s.x, y: s.y }];
    for (let i = 0; i < 420 && P.speed(s) > 3; i++) {
      P.step(sim, 1 / 60, false, s);
      if (i % 7 === 0) pts.push({ x: s.x, y: s.y });
      if (!s.alive) break;
    }
    pts.push({ x: s.x, y: s.y });
    return pts;
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now; st.time += dt;
    if (st.phase === 'aim') st.preview = previewPath();
    if (st.phase === 'aiWait') {
      st.aiTimer -= dt;
      if (st.aiTimer <= 0) {
        const plan = Curling.AI.planShot(st);
        st.aiCall = `CPU calls: ${plan.call}`;
        deliver(plan.angle, plan.power, plan.spin);
      }
    }
    if (st.phase === 'sliding') {
      st.sweeping = st.turn === 0 ? Curling.Input.sweeping()
                                  : (st.active && P.speed(st.active) > 90 && Math.random() < 0.75);
      for (let k = 0; k < 3; k++) P.step(st.stones, dt / 3, st.sweeping, st.active);
      if (!P.anyMoving(st.stones)) { st.sweeping = false; settle(); }
    }
    st.particles = st.particles.filter(p => (p.life -= dt * 1.4) > 0);
    st.particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; });
    Curling.Render.draw(g, st);
    requestAnimationFrame(frame);
  }
  // Demo scenes for screenshots: #cover / #action / #score (real rendering).
  function demo(scene) {
    reset(4); st.end = 3; st.score = [3, 2]; st.hammer = 0;
    const put = (team, x, y) => { const s = P.makeStone(team, x, y); s.angle = x; st.stones.push(s); return s; };
    put(0, C.houseX - 8, C.houseY - 18); put(1, C.houseX + 34, C.houseY + 30);
    put(0, C.houseX - 58, C.houseY + 44); put(1, C.houseX - 92, C.houseY - 64);
    put(1, C.farHogX + 84, C.centerY - 96);            // guard
    put(0, C.houseX + 66, C.houseY - 52);
    st.thrown = [3, 3]; st.turn = 0;
    if (scene === 'action') {
      const s = put(0, 640, C.centerY - 46);
      s.vx = 240; s.vy = 26; s.spin = -0.8; s.trail = [];
      for (let i = 0; i < 26; i++) s.trail.push({ x: 640 - i * 13, y: C.centerY - 46 - i * 1.7 });
      st.active = s; st.phase = 'sliding'; st.sweeping = true; st.thrown = [2, 3];
      st.message = 'Stone away! Hold SPACE / mouse to SWEEP 🧹';
    } else if (scene === 'score') {
      st.phase = 'banner'; st.banner = 'YOU SCORE 2!';
      st.bannerSub = 'End 3 done · YOU 5 — 2 CPU\n🔨 Hammer: CPU · next end starting…';
      st.message = 'End complete.';
    } else {
      st.phase = 'aim'; st.aimAngle = -0.012; st.aimPower = 438; st.curl = -0.45;
      st.message = 'Your stone — drag back & release. You hold the 🔨 hammer.';
    }
  }
  document.querySelectorAll('[data-ends]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-ends]').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); reset(+b.dataset.ends);
  }));
  document.getElementById('restart').addEventListener('click', () => reset());
  Curling.Input.bind(canvas, st, { deliver });
  const scene = location.hash.replace('#', '');
  if (['cover', 'action', 'score'].includes(scene)) demo(scene); else reset(4);
  requestAnimationFrame(frame);
})();
