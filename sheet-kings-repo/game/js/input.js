// input.js — mouse slingshot delivery, keyboard aim/curl, sweep control.
window.Curling = window.Curling || {};
Curling.Input = (function () {
  const C = Curling.Config;
  const keys = {};
  let dragStart = null, mouse = { x: C.houseX, y: C.centerY }, mouseDown = false;
  function bind(canvas, st, hooks) {
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * C.W / r.width, y: (e.clientY - r.top) * C.H / r.height };
    };
    canvas.addEventListener('mousemove', e => {
      mouse = pos(e);
      if (st.phase === 'aim' && !dragStart) {
        st.aimAngle = Math.atan2(mouse.y - C.centerY, Math.max(60, mouse.x - C.hackX));
      }
      if (dragStart && st.phase === 'aim') {
        const dx = dragStart.x - mouse.x, dy = dragStart.y - mouse.y;
        st.aimPower = Math.min(620, Math.hypot(dx, dy) * 2.1);
        st.aimAngle = Math.atan2(-dy, Math.max(30, dx));
      }
    });
    canvas.addEventListener('mousedown', e => {
      Curling.Audio.ensure(); mouseDown = true;
      if (st.phase === 'aim') dragStart = pos(e);
    });
    window.addEventListener('mouseup', () => {
      mouseDown = false;
      if (dragStart && st.phase === 'aim') {
        if (st.aimPower > 90) hooks.deliver(st.aimAngle, st.aimPower, st.curl);
        dragStart = null;
      }
    });
    window.addEventListener('keydown', e => {
      keys[e.key.toLowerCase()] = true;
      if (e.key === ' ') e.preventDefault();
      if (st.phase !== 'aim') return;
      if (e.key.toLowerCase() === 'a') st.curl = Math.max(-1, st.curl - 0.5);
      if (e.key.toLowerCase() === 'd') st.curl = Math.min(1, st.curl + 0.5);
      if (e.key === 'ArrowUp') st.aimPower = Math.min(620, st.aimPower + 14);
      if (e.key === 'ArrowDown') st.aimPower = Math.max(80, st.aimPower - 14);
      if (e.key === 'ArrowLeft') st.aimAngle -= 0.008;
      if (e.key === 'ArrowRight') st.aimAngle += 0.008;
      if (e.key === 'Enter') hooks.deliver(st.aimAngle, st.aimPower, st.curl);
    });
    window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  }
  const sweeping = () => !!(keys[' '] || mouseDown);
  return { bind, sweeping };
})();
