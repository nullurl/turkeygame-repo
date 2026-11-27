// Gobble Dash — screenshot presets (?shot=start|play|end&seed=1).
// One clear job: frozen frames for the hand-in screenshots.
'use strict';

function applyShot(s, name) {
  if (name === 'start') {
    s.mode = 'title';
    s.dist = 0;
    s.score = 0;
    s.lives = CFG.LIVES;
    s.gap = CFG.GAP0;
  } else if (name === 'play') {
    s.mode = 'play';
    s.dist = 420;
    s.score = 850;
    s.lives = 2;
    s.gap = 9;
    s.turkeyY = 220;      // mid-jump over a fence
    s.turkeyV = 350;
    s.world.obstacles.push({ kind: 'fence', x: 300, w: 26, h: 66, hit: false });
    s.world.obstacles.push({ kind: 'hay', x: 560, w: 84, h: 74, hit: false });
    s.world.obstacles.push({ kind: 'oven', x: 940, w: 96, h: 118, hit: false });
    s.world.corn.push({ x: 430, y: CFG.GROUND_Y - 170, taken: false });
    s.world.corn.push({ x: 700, y: CFG.GROUND_Y - 150, taken: false });
    s.world.knives.push({ x: 820, y: 220, vy: 0, state: 'fall', t: 0 });
  } else if (name === 'end') {
    s.mode = 'end';
    s.escaped = true;
    s.dist = CFG.ESCAPE_DIST;
    s.score = 2140;
    s.lives = 2;
    s.gap = 12;
    s.cornEaten = 23;
    s.best = CFG.ESCAPE_DIST;
  }
}
