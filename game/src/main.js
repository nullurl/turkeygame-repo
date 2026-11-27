// Gobble Dash — game loop and state machine. One clear job: run the game.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function newState(seed) {
  const world = makeWorld(seed);
  world.initClouds();
  return {
    mode: 'title',
    time: 0,
    dist: 0,
    score: 0,
    lives: CFG.LIVES,
    gap: CFG.GAP0,
    cornEaten: 0,
    turkeyY: 0,
    turkeyV: 0,
    ducking: false,
    speed: CFG.SPEED0,
    flash: 0,
    escaped: false,
    best: 0,
    world,
    seed,
  };
}

function startRun(s) {
  s.world.reset();
  s.mode = 'play';
  s.dist = 0;
  s.score = 0;
  s.lives = CFG.LIVES;
  s.gap = CFG.GAP0;
  s.cornEaten = 0;
  s.turkeyY = 0;
  s.turkeyV = 0;
  s.ducking = false;
  s.speed = CFG.SPEED0;
  s.flash = 0;
  s.escaped = false;
}

function hitObstacle(s, o) {
  if (o.hit) return;
  o.hit = true;
  s.lives -= 1;
  s.gap = Math.max(0, s.gap - 4);
  s.flash = 1;
  blip(160, 0.25);
  if (s.lives <= 0) endRun(s, false);
}

function endRun(s, escaped) {
  s.mode = 'end';
  s.escaped = escaped;
  s.best = Math.max(s.best, s.dist);
  try { localStorage.setItem('gobble-dash-best', String(Math.floor(s.best))); } catch (err) { /* best is optional */ }
}

function update(s, dt) {
  s.time += dt;
  s.flash = Math.max(0, s.flash - dt * 2);
  if (s.mode !== 'play') return;

  // Speed grows with distance; the farmer closes in as stages get harder.
  s.speed = Math.min(CFG.SPEED_MAX, CFG.SPEED0 + s.dist * 0.22);
  s.dist += (s.speed * dt) / 12;
  s.score += Math.floor(s.speed * dt / 12);
  s.gap = Math.max(0, s.gap - dt * (0.12 + s.dist / 4000));

  // Turkey physics: jump velocity is positive (up); gravity pulls it down.
  s.turkeyV -= CFG.GRAV * dt;
  s.turkeyY += s.turkeyV * dt;
  if (s.turkeyY <= 0) { s.turkeyY = 0; s.turkeyV = 0; }

  s.world.update(dt, s.dist, s.speed);

  const box = Render.turkeyBox(s);

  // Obstacles: puddles slow, everything else costs a life.
  for (const o of s.world.obstacles) {
    const ox = o.x, oy = CFG.GROUND_Y - o.h;
    if (box.x + box.w > ox && box.x < ox + o.w && box.y + box.h > oy && box.y < oy + o.h) {
      if (o.kind === 'puddle') {
        if (!o.hit) { o.hit = true; s.gap = Math.max(0, s.gap - 2); s.speed *= 0.85; }
      } else {
        hitObstacle(s, o);
      }
    }
  }

  // Falling knives: a hit while the blade is at turkey height.
  for (const k of s.world.knives) {
    if (k.state === 'fall' && k.y > CFG.GROUND_Y - 200 && k.y < CFG.GROUND_Y) {
      if (Math.abs(k.x - (box.x + box.w / 2)) < 46 && box.y + box.h > k.y - 30) {
        k.state = 'stuck'; k.y = CFG.GROUND_Y - 8;
        hitObstacle(s, { hit: false });
      }
    }
  }

  // Corn: +25 points and the farmer falls half a metre back.
  for (const c of s.world.corn) {
    if (!c.taken && Math.abs(c.x - (box.x + box.w / 2)) < 44 && Math.abs(c.y - (box.y + 30)) < 52) {
      c.taken = true;
      s.cornEaten += 1;
      s.score += 25;
      s.gap = Math.min(CFG.GAP0, s.gap + 0.5);
      blip(880, 0.06);
    }
  }

  if (s.gap <= 0) { endRun(s, false); return; }
  if (s.dist >= CFG.ESCAPE_DIST) { endRun(s, true); }
}

function frame(s, last) {
  const now = performance.now();
  const dt = Math.min(0.05, (now - last) / 1000);
  update(s, dt);
  Render.draw(ctx, s);
  requestAnimationFrame((t) => frame(s, now));
}

(function boot() {
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 1);
  const s = newState(seed);
  try {
    s.best = Number(localStorage.getItem('gobble-dash-best') || 0);
  } catch (err) { /* best is optional */ }
  const shot = params.get('shot');
  if (shot) applyShot(s, shot);
  bindInput(s, canvas);
  requestAnimationFrame((t) => frame(s, t));
})();
