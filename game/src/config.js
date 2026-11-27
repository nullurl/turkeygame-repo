// Gobble Dash — constants and stages. One clear job: the numbers.
'use strict';

const CFG = {
  W: 1280, H: 720,
  GROUND_Y: 600,
  TURKEY_X: 200,
  GRAV: 2600,
  JUMP_V: 980,
  SPEED0: 330,
  SPEED_MAX: 580,
  ESCAPE_DIST: 1000,
  LIVES: 3,
  GAP0: 14,
};

const STAGES = [
  { name: 'THE FARMYARD', from: 0, skyTop: '#fde68a', skyBot: '#fcd34d', ground: '#92400e', groundTop: '#65a30d', far: '#b45309' },
  { name: 'THE BARN', from: 300, skyTop: '#fdba74', skyBot: '#f59e0b', ground: '#78350f', groundTop: '#a16207', far: '#7c2d12' },
  { name: 'THE KITCHEN', from: 650, skyTop: '#fca5a5', skyBot: '#f87171', ground: '#7f1d1d', groundTop: '#b45309', far: '#450a0a' },
];

function stageAt(dist) {
  let s = STAGES[0];
  for (const st of STAGES) if (dist >= st.from) s = st;
  return s;
}
