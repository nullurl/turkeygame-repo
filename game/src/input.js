// Gobble Dash — keyboard and mouse/touch input. One clear job: controls.
'use strict';

function bindInput(s, canvas) {
  function jump() {
    if (s.mode === 'title') { startRun(s); return; }
    if (s.mode === 'end') { startRun(s); return; }
    if (s.mode === 'play' && s.turkeyY <= 0.5) {
      s.turkeyV = CFG.JUMP_V;
      blip(520, 0.08);
    }
  }

  addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump(); }
    if (e.code === 'ArrowDown') { s.ducking = true; }
    if (e.code === 'KeyP' && (s.mode === 'play' || s.mode === 'paused')) {
      s.mode = s.mode === 'play' ? 'paused' : 'play';
    }
    if (e.code === 'KeyR' && s.mode === 'end') { startRun(s); }
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') s.ducking = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (s.mode === 'play' && s.turkeyY <= 0.5) {
      s.turkeyV = CFG.JUMP_V;
      blip(520, 0.08);
    } else {
      jump();
    }
  });
}

// Tiny WebAudio blips, synthesized in code — no audio assets.
let audioCtx = null;
function blip(freq, dur) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.05, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (err) { /* sound is optional */ }
}
