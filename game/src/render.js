// Gobble Dash — all drawing: farm, turkey, farmer, HUD and screens.
// One clear job: what the player sees.
'use strict';

const Render = {
  turkeyBox(s) {
    const h = s.ducking ? 44 : 66;
    return { x: CFG.TURKEY_X - 34, y: CFG.GROUND_Y - s.turkeyY - h, w: 68, h };
  },

  draw(ctx, s) {
    const stage = stageAt(s.dist);
    this.sky(ctx, stage, s.time);
    this.far(ctx, stage, s.dist);
    this.ground(ctx, stage);
    for (const c of s.world.clouds) this.cloud(ctx, c);
    for (const c of s.world.corn) this.corn(ctx, c);
    for (const o of s.world.obstacles) this.obstacle(ctx, o, stage);
    for (const k of s.world.knives) this.knife(ctx, k);
    this.farmer(ctx, s);
    this.turkey(ctx, s);
    this.hud(ctx, s, stage);
    if (s.mode === 'title') this.title(ctx, s);
    if (s.mode === 'end') this.endScreen(ctx, s);
    if (s.mode === 'paused') this.paused(ctx);
    if (s.flash > 0) {
      ctx.fillStyle = 'rgba(220,38,38,' + Math.min(0.35, s.flash * 0.35) + ')';
      ctx.fillRect(0, 0, CFG.W, CFG.H);
    }
  },

  sky(ctx, stage, t) {
    const g = ctx.createLinearGradient(0, 0, 0, CFG.GROUND_Y);
    g.addColorStop(0, stage.skyTop);
    g.addColorStop(1, stage.skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CFG.W, CFG.GROUND_Y);
    // Autumn sun.
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254,243,199,0.5)';
    ctx.beginPath();
    ctx.arc(1080, 110, 74, 0, Math.PI * 2);
    ctx.fill();
  },

  cloud(ctx, c) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 52 * c.s, 20 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + 34 * c.s, c.y + 6, 34 * c.s, 16 * c.s, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - 34 * c.s, c.y + 8, 30 * c.s, 14 * c.s, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  far(ctx, stage, dist) {
    // Distant barn, silo and fence posts scrolling slowly.
    ctx.fillStyle = stage.far;
    const off = (dist * 22) % 420;
    ctx.fillRect(120 - off, 470, 190, 130);
    ctx.beginPath();
    ctx.moveTo(100 - off, 470); ctx.lineTo(215 - off, 400); ctx.lineTo(330 - off, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(360 - off, 430, 54, 170);
    ctx.beginPath(); ctx.arc(387 - off, 430, 27, Math.PI, 0); ctx.fill();
    ctx.fillRect(120 + 420 - off, 470, 190, 130);
    ctx.beginPath();
    ctx.moveTo(100 + 420 - off, 470); ctx.lineTo(215 + 420 - off, 400); ctx.lineTo(330 + 420 - off, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 40 - (dist * 60) % 90; x < CFG.W; x += 90) {
      ctx.fillRect(x, 560, 6, 40);
    }
    ctx.fillRect(0, 568, CFG.W, 5);
  },

  ground(ctx, stage) {
    ctx.fillStyle = stage.groundTop;
    ctx.fillRect(0, CFG.GROUND_Y, CFG.W, 14);
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, CFG.GROUND_Y + 14, CFG.W, CFG.H - CFG.GROUND_Y - 14);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let x = 0; x < CFG.W; x += 64) ctx.fillRect(x, CFG.GROUND_Y + 40, 34, 4);
  },

  corn(ctx, c) {
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, 12, 18, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(c.x - 4, c.y - 4, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.ellipse(c.x + 4, c.y + 4, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#65a30d';
    ctx.fillRect(c.x - 2, c.y + 16, 4, 10);
  },

  obstacle(ctx, o, stage) {
    if (o.kind === 'fence') {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(o.x, CFG.GROUND_Y - o.h, 8, o.h);
      ctx.fillRect(o.x + o.w - 8, CFG.GROUND_Y - o.h, 8, o.h);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(o.x - 6, CFG.GROUND_Y - o.h + 8, o.w + 12, 8);
      ctx.fillRect(o.x - 6, CFG.GROUND_Y - o.h + 34, o.w + 12, 8);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#eab308';
      ctx.beginPath(); ctx.arc(o.x + o.w / 2, CFG.GROUND_Y - o.h / 2, o.h / 2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#a16207'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(o.x + o.w / 2, CFG.GROUND_Y - o.h / 2, o.h / 2 - 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(o.x + 8, CFG.GROUND_Y - 10); ctx.lineTo(o.x + o.w - 8, CFG.GROUND_Y - o.h + 10); ctx.stroke();
    } else if (o.kind === 'puddle') {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, CFG.GROUND_Y - 4, o.w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath(); ctx.ellipse(o.x + o.w / 2 - 14, CFG.GROUND_Y - 6, 18, 3, 0, 0, Math.PI * 2); ctx.fill();
    } else if (o.kind === 'oven') {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(o.x, CFG.GROUND_Y - o.h, o.w, o.h);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(o.x + 12, CFG.GROUND_Y - o.h + 18, o.w - 24, 46);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(o.x + 22, CFG.GROUND_Y - o.h + 26, o.w - 44, 30);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', o.x + o.w / 2, CFG.GROUND_Y - o.h - 10);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.moveTo(o.x + 20, CFG.GROUND_Y - o.h + 40);
      ctx.quadraticCurveTo(o.x + 34, CFG.GROUND_Y - o.h + 8, o.x + 48, CFG.GROUND_Y - o.h + 40);
      ctx.quadraticCurveTo(o.x + 62, CFG.GROUND_Y - o.h + 8, o.x + 76, CFG.GROUND_Y - o.h + 40);
      ctx.closePath(); ctx.fill();
    }
  },

  knife(ctx, k) {
    // Warning shadow while it falls, blade stuck in the dirt after.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(k.x, CFG.GROUND_Y - 2, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(k.x, k.y);
    ctx.rotate(0.15);
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(-7, -34); ctx.lineTo(7, -34); ctx.lineTo(3, 26); ctx.lineTo(-3, 26);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-6, 26, 12, 16);
    ctx.restore();
  },

  farmer(ctx, s) {
    // The farmer trails behind the turkey; the gap bar in the HUD is his distance.
    const fx = CFG.TURKEY_X - 90 - s.gap * 14;
    if (fx < -60) return;
    const bob = Math.sin(s.time * 11) * 4;
    ctx.save();
    ctx.translate(fx, CFG.GROUND_Y + bob);
    ctx.fillStyle = '#1e3a8a';           // overalls
    ctx.fillRect(-26, -96, 52, 96);
    ctx.fillStyle = '#f8fafc';           // shirt
    ctx.fillRect(-26, -96, 52, 34);
    ctx.fillStyle = '#92400e';           // arms reaching forward
    ctx.fillRect(8, -88, 46, 12);
    ctx.fillRect(8, -72, 40, 12);
    ctx.fillStyle = '#fcd9b8';           // head + hands
    ctx.beginPath(); ctx.arc(0, -116, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(56, -84, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, -68, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f';           // hat
    ctx.fillRect(-26, -136, 52, 10);
    ctx.fillRect(-16, -158, 32, 24);
    ctx.fillStyle = '#111827';           // angry eyes + moustache
    ctx.fillRect(6, -122, 7, 4);
    ctx.fillRect(6, -112, 16, 5);
    ctx.restore();
    if (fx > 100) {
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('THE FARMER IS ' + Math.max(0, s.gap).toFixed(0) + 'm BEHIND!', fx + 10, CFG.GROUND_Y - 168);
    }
  },

  turkey(ctx, s) {
    const box = this.turkeyBox(s);
    const cx = box.x + box.w / 2;
    const feetY = box.y + box.h;
    const run = Math.sin(s.time * 16) * 6;
    ctx.save();
    ctx.translate(cx, feetY);
    // Pale halo so the brown turkey reads against the brown barn.
    ctx.fillStyle = 'rgba(254,243,199,0.45)';
    ctx.beginPath();
    ctx.ellipse(0, -36, 52, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    // Legs.
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-8, -14); ctx.lineTo(-8 + run, 0);
    ctx.moveTo(10, -14); ctx.lineTo(10 - run, 0);
    ctx.stroke();
    // Tail feathers.
    ctx.fillStyle = '#92400e';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate(i * 0.35 - 0.5);
      ctx.beginPath();
      ctx.ellipse(-26, -34, 10, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(0, -34, 34, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.ellipse(4, -30, 22, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(-2, -30, 16, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Head, beak, wattle.
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.arc(26, -58, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(36, -62); ctx.lineTo(52, -56); ctx.lineTo(36, -52);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(32, -46, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.arc(30, -62, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  hud(ctx, s, stage) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, CFG.W, 64);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + s.score, 20, 26);
    ctx.fillText('DIST ' + Math.floor(s.dist) + 'm / ' + CFG.ESCAPE_DIST + 'm', 20, 52);
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, CFG.W / 2, 26);
    ctx.fillStyle = '#fde68a';
    ctx.font = '15px system-ui, sans-serif';
    const pct = Math.min(1, s.dist / CFG.ESCAPE_DIST);
    ctx.fillRect(CFG.W / 2 - 150, 36, 300 * pct, 8);
    ctx.strokeStyle = '#fde68a';
    ctx.strokeRect(CFG.W / 2 - 150, 36, 300, 8);
    ctx.fillText('ESCAPE PROGRESS', CFG.W / 2, 60);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('♥'.repeat(Math.max(0, s.lives)) + '♡'.repeat(Math.max(0, CFG.LIVES - s.lives)), CFG.W - 20, 26);
    // Farmer gap bar.
    const gapPct = Math.max(0, Math.min(1, s.gap / CFG.GAP0));
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(CFG.W - 220, 40, 200 * (1 - gapPct), 10);
    ctx.strokeStyle = '#fff';
    ctx.strokeRect(CFG.W - 220, 40, 200, 10);
    ctx.fillStyle = '#fff';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('FARMER GAP ' + Math.max(0, s.gap).toFixed(0) + 'm', CFG.W - 20, 60);
  },

  panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(20,10,6,0.78)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
  },

  title(ctx, s) {
    this.panel(ctx, 290, 110, 700, 420);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('GOBBLE DASH', CFG.W / 2, 190);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('Thanksgiving is coming. You are the dinner.', CFG.W / 2, 232);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('Run ' + CFG.ESCAPE_DIST + 'm from the farmyard, through the barn,', CFG.W / 2, 282);
    ctx.fillText('past the kitchen oven — and do not get caught.', CFG.W / 2, 308);
    ctx.fillStyle = '#fff';
    ctx.fillText('SPACE / ↑ / TAP — jump    ↓ — duck    P — pause', CFG.W / 2, 356);
    ctx.fillText('Grab corn for points. Fences, hay and ovens: jump them.', CFG.W / 2, 384);
    ctx.fillText('Puddles slow you down. Falling knives: keep moving.', CFG.W / 2, 412);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press SPACE or click to start', CFG.W / 2, 462);
    if (s.best > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = '18px system-ui, sans-serif';
      ctx.fillText('Best escape so far: ' + Math.floor(s.best) + 'm', CFG.W / 2, 496);
    }
  },

  endScreen(ctx, s) {
    this.panel(ctx, 290, 130, 700, 400);
    ctx.textAlign = 'center';
    if (s.escaped) {
      ctx.fillStyle = '#4ade80';
      ctx.font = 'bold 56px system-ui, sans-serif';
      ctx.fillText('ESCAPED!', CFG.W / 2, 210);
      ctx.fillStyle = '#fff';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('You made it to the woods. No turkey dinner tonight.', CFG.W / 2, 252);
    } else {
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 56px system-ui, sans-serif';
      ctx.fillText('CAUGHT!', CFG.W / 2, 210);
      ctx.fillStyle = '#fff';
      ctx.font = '22px system-ui, sans-serif';
      ctx.fillText('The farmer got you at ' + Math.floor(s.dist) + 'm. Dinner is served.', CFG.W / 2, 252);
    }
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Score ' + s.score + '   ·   Distance ' + Math.floor(s.dist) + 'm   ·   Corn ' + s.cornEaten, CFG.W / 2, 306);
    ctx.fillText('Best escape: ' + Math.floor(s.best) + 'm', CFG.W / 2, 340);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Press R or click to run again', CFG.W / 2, 402);
  },

  paused(ctx) {
    this.panel(ctx, 440, 280, 400, 120);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 32px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CFG.W / 2, 330);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press P to resume', CFG.W / 2, 364);
  },
};
