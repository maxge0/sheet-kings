// physics.js — stone motion: friction, curl, sweeping effect, collisions.
window.Curling = window.Curling || {};
Curling.Physics = (function () {
  const C = Curling.Config;
  function makeStone(team, x, y) {
    return { team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * 6.28,
             moving: false, alive: true, trail: [], delivered: false, touched: false };
  }
  function speed(s) { return Math.hypot(s.vx, s.vy); }
  // Advance every live stone by dt seconds. `sweeping` applies to the
  // stone currently being delivered (the one the sweepers run with).
  function step(stones, dt, sweeping, active) {
    for (const s of stones) {
      if (!s.alive || speed(s) < 0.01) { s.vx = s.vy = 0; s.moving = false; continue; }
      s.moving = true;
      const sp = speed(s), ux = s.vx / sp, uy = s.vy / sp;
      const isActive = (s === active);
      const fric = C.friction * (isActive && sweeping ? 1 - C.sweepFrictionCut : 1);
      // Curl: lateral acceleration, stronger as the stone slows down.
      const curlK = C.curlAccel * s.spin * Math.min(1, 130 / (sp + 40)) *
                    (isActive && sweeping ? 1 - C.sweepCurlCut : 1);
      s.vx += (-uy * curlK - ux * fric) * dt;
      s.vy += ( ux * curlK - uy * fric) * dt;
      if (speed(s) < fric * dt * 1.2 && sp < 14) { s.vx = s.vy = 0; s.moving = false; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.angle += s.spin * dt * 1.6;
      if (sp > 60 && (s.trail.length === 0 ||
          Math.hypot(s.x - s.trail[s.trail.length-1].x, s.y - s.trail[s.trail.length-1].y) > 9)) {
        s.trail.push({ x: s.x, y: s.y }); if (s.trail.length > 90) s.trail.shift();
      }
      // Out of play: past the back line, off the sides, or back over near hog.
      if (s.x > C.backX + C.stoneR || s.y < C.sheet.top + 6 || s.y > C.sheet.bottom - 6 ||
          s.x < C.sheet.left) s.alive = false;
    }
    collide(stones);
  }
  function collide(stones) {
    for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (!a.alive || !b.alive) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = C.stoneR * 2;
      if (d === 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d, overlap = (min - d) / 2;
      a.x -= nx * overlap; a.y -= ny * overlap; b.x += nx * overlap; b.y += ny * overlap;
      const rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
      if (vn >= 0) continue;
      const imp = -(1 + C.restitution) * vn / 2;
      a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
      a.touched = b.touched = true;
      if (Curling.Audio) Curling.Audio.clack(Math.min(1, Math.abs(vn) / 260));
      if (Curling.onCollision) Curling.onCollision((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(vn));
    }
  }
  function anyMoving(stones) { return stones.some(s => s.alive && speed(s) > 2); }
  // Speed needed to stop exactly `dist` px ahead on clean ice.
  function drawSpeed(dist) { return Math.sqrt(2 * C.friction * Math.max(0, dist)); }
  return { makeStone, step, anyMoving, speed, drawSpeed };
})();
