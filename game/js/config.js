// config.js — sheet geometry, teams and tuning constants for Sheet Kings.
window.Curling = window.Curling || {};
Curling.Config = {
  W: 1280, H: 720,
  sheet: { left: 46, right: 1234, top: 108, bottom: 612 },
  hackX: 150, nearHogX: 330, farHogX: 838,
  houseX: 1032, houseY: 360, teeX: 1032, backX: 1152, centerY: 360,
  rings: [112, 76, 40, 15],           // 12ft, 8ft, 4ft, button
  stoneR: 17,
  friction: 58,                        // px/s^2 ice deceleration
  sweepFrictionCut: 0.38,              // sweeping lowers friction by 38%
  sweepCurlCut: 0.62,                  // ...and straightens the curl
  curlAccel: 26,                       // lateral accel at full rotation
  restitution: 0.92,                   // stone-on-stone bounciness
  stonesPerTeam: 8,
  teams: [
    { name: 'YOU',  short: 'RED',    color: '#c8102e', light: '#ff5a6e' },
    { name: 'CPU',  short: 'YELLOW', color: '#e8a812', light: '#ffd23e' }
  ]
};
