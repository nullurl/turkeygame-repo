// Gobble Dash — the world: spawning and moving obstacles, corn and knives.
// One clear job: what the turkey runs into, and when.
'use strict';

function makeWorld(seed) {
  const rng = mulberry32(seed);
  return {
    rng,
    obstacles: [],   // {kind:'fence'|'hay'|'puddle'|'oven', x, w, h, hit}
    knives: [],      // {x, y, vy, state:'fall'|'stuck', t}
    corn: [],        // {x, y, taken}
    clouds: [],
    nextSpawn: 500,
    spawnGap: 420,
    initClouds() {
      for (let i = 0; i < 7; i++) {
        this.clouds.push({ x: rng() * CFG.W, y: 40 + rng() * 160, s: 0.6 + rng() * 0.9, v: 12 + rng() * 20 });
      }
    },
    reset() {
      this.obstacles = [];
      this.knives = [];
      this.corn = [];
      this.nextSpawn = 520;
      this.spawnGap = 420;
    },
    // Pick the next thing in the turkey's path for this stage.
    spawn(dist, speed) {
      const stage = stageAt(dist);
      const roll = this.rng();
      const x = CFG.W + 80;
      if (stage.name === 'THE KITCHEN' && roll < 0.28) {
        this.obstacles.push({ kind: 'oven', x, w: 96, h: 118, hit: false });
      } else if (roll < 0.30) {
        this.obstacles.push({ kind: 'fence', x, w: 26, h: 66, hit: false });
      } else if (roll < 0.55) {
        this.obstacles.push({ kind: 'hay', x, w: 84, h: 74, hit: false });
      } else if (roll < 0.72) {
        this.obstacles.push({ kind: 'puddle', x, w: 110, h: 14, hit: false });
      } else if (roll < 0.86) {
        this.knives.push({ x: CFG.TURKEY_X + 260 + this.rng() * 300, y: -60, vy: 0, state: 'fall', t: 0 });
      } else {
        // A corn arc to jump for: three kernels over the next gap.
        for (let i = 0; i < 3; i++) {
          this.corn.push({ x: x + i * 56, y: CFG.GROUND_Y - 150 - Math.sin(i * 1.1) * 30, taken: false });
        }
      }
      // Corn sometimes rides above a fence or hay bale.
      if (this.rng() < 0.45) {
        this.corn.push({ x: x + 40, y: CFG.GROUND_Y - 170, taken: false });
      }
      this.spawnGap = Math.max(300, 460 - dist * 0.12 - (speed - CFG.SPEED0) * 0.35) + this.rng() * 160;
    },
    update(dt, dist, speed) {
      for (const c of this.clouds) {
        c.x -= c.v * dt;
        if (c.x < -160) { c.x = CFG.W + 60; c.y = 40 + this.rng() * 160; }
      }
      this.nextSpawn -= speed * dt;
      if (this.nextSpawn <= 0) {
        this.spawn(dist, speed);
        this.nextSpawn = this.spawnGap;
      }
      for (const o of this.obstacles) o.x -= speed * dt;
      for (const c of this.corn) c.x -= speed * dt;
      for (const k of this.knives) {
        if (k.state === 'fall') {
          k.vy += 2400 * dt;
          k.y += k.vy * dt;
          if (k.y >= CFG.GROUND_Y - 8) { k.y = CFG.GROUND_Y - 8; k.state = 'stuck'; k.t = 0; }
        } else {
          k.t += dt;
        }
      }
      this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
      this.corn = this.corn.filter((c) => c.x > -40 && !c.taken);
      this.knives = this.knives.filter((k) => k.t < 6);
    },
  };
}
