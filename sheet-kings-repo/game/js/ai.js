// ai.js — CPU skip: reads the house, picks draw / guard / take-out / freeze.
window.Curling = window.Curling || {};
Curling.AI = (function () {
  const C = Curling.Config, P = Curling.Physics;
  const distToButton = s => Math.hypot(s.x - C.houseX, s.y - C.houseY);
  function shotStone(stones, team) {
    const inHouse = stones.filter(s => s.alive && s.team === team && distToButton(s) < C.rings[0] + C.stoneR);
    return inHouse.sort((a, b) => distToButton(a) - distToButton(b))[0] || null;
  }
  // Returns {angle, power(px/s), spin, call} for the CPU delivery.
  function planShot(state) {
    const stones = state.stones, me = 1, foe = 0;
    const foeShot = shotStone(stones, foe), myShot = shotStone(stones, me);
    const stonesLeft = state.thrown[me];
    const err = () => (Math.random() + Math.random() - 1);   // triangular error
    let target, extra = 0, call;
    if (foeShot && (!myShot || distToButton(foeShot) < distToButton(myShot)) && stonesLeft >= 2) {
      target = { x: foeShot.x, y: foeShot.y }; extra = 150; call = 'TAKE-OUT!';
    } else if (!myShot && stonesLeft <= 3) {
      target = { x: C.houseX - 6, y: C.houseY + err() * 26 }; call = 'DRAW TO THE BUTTON';
    } else if (myShot && stonesLeft >= 5) {
      target = { x: C.farHogX + 70, y: C.centerY + (myShot.y > C.centerY ? -34 : 34) };
      call = 'GUARD';
    } else if (foeShot && myShot) {
      target = { x: foeShot.x - C.stoneR * 2 - 2, y: foeShot.y }; call = 'FREEZE';
    } else {
      target = { x: C.houseX + err() * 40, y: C.houseY + err() * 60 }; call = 'DRAW';
    }
    const dx = target.x - C.hackX, dy = target.y - C.centerY;
    const spin = dy > 12 ? -0.8 : dy < -12 ? 0.8 : (Math.random() < 0.5 ? -0.6 : 0.6);
    // Aim wide of the target; the curl brings the stone back.
    const aimY = target.y - spin * 46;
    const angle = Math.atan2(aimY - C.centerY, dx) + err() * 0.006;
    const dist = Math.hypot(dx, dy) + extra;
    const power = P.drawSpeed(dist) * (1 + err() * 0.028);
    return { angle, power, spin, call };
  }
  return { planShot, shotStone, distToButton };
})();
