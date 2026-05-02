// ─── TradeTrainer Premium Sound Engine ────────────────────────────────────────
// Pure Web Audio API synthesis — no external files required.

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let ambienceActive = false;
let sustainedNodes: (AudioBufferSourceNode | OscillatorNode | GainNode)[] = [];
let ambTimers: ReturnType<typeof setTimeout>[] = [] ;

// ─── Context ──────────────────────────────────────────────────────────────────

function getCtx(): AudioContext {
  if (!ctx || ctx.state === "closed") {
    ctx = new AudioContext();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.72;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function getMaster(): GainNode { getCtx(); return masterGain!; }

// ─── Reverb (simple convolution approximation with delay network) ─────────────

function addReverb(audioCtx: AudioContext, source: AudioNode, master: GainNode, amount = 0.22) {
  const delay1 = audioCtx.createDelay(0.5);
  const delay2 = audioCtx.createDelay(0.5);
  const fbGain = audioCtx.createGain();
  const outGain = audioCtx.createGain();
  delay1.delayTime.value = 0.13;
  delay2.delayTime.value = 0.21;
  fbGain.gain.value = 0.28;
  outGain.gain.value = amount;
  source.connect(delay1);
  delay1.connect(delay2);
  delay2.connect(fbGain);
  fbGain.connect(delay1);
  delay2.connect(outGain);
  outGain.connect(master);
}

// ─── Synth pad note helper ─────────────────────────────────────────────────────

function padNote(audioCtx: AudioContext, master: GainNode, freq: number, vol: number, attack: number, release: number, startTime: number, type: OscillatorType = "sine") {
  const osc = audioCtx.createOscillator();
  const env = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0, startTime);
  env.gain.linearRampToValueAtTime(vol, startTime + attack);
  env.gain.setValueAtTime(vol, startTime + attack + 0.05);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + attack + release);
  osc.connect(env);
  env.connect(master);
  osc.start(startTime);
  osc.stop(startTime + attack + release + 0.05);
  return osc;
}

// ─── Ambience: premium trading terminal atmosphere ────────────────────────────

export function startAmbience() {
  if (ambienceActive) return;
  ambienceActive = true;
  const audioCtx = getCtx();
  const master = getMaster();

  // ── Deep synth drone pad (chord: C2 + G2 + E3) ──────────────────────────────
  const droneFreqs = [65.41, 98.0, 164.81, 196.0];
  droneFreqs.forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = i < 2 ? "sine" : "triangle";
    osc.frequency.value = freq;
    const lfo = audioCtx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08 + i * 0.03;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 0.5;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    const g = audioCtx.createGain();
    g.gain.value = 0;
    const targetVol = [0.045, 0.035, 0.022, 0.018][i];
    g.gain.linearRampToValueAtTime(targetVol, audioCtx.currentTime + 3.5);
    osc.connect(g);
    g.connect(master);
    osc.start();
    lfo.start();
    sustainedNodes.push(osc, lfo, g);
  });

  // ── High filtered shimmer (airy texture) ────────────────────────────────────
  const shimmerOsc = audioCtx.createOscillator();
  shimmerOsc.type = "sine";
  shimmerOsc.frequency.value = 1174.66; // D6
  const shimmerG = audioCtx.createGain();
  shimmerG.gain.value = 0.008;
  const hpf = audioCtx.createBiquadFilter();
  hpf.type = "highpass";
  hpf.frequency.value = 800;
  shimmerOsc.connect(hpf);
  hpf.connect(shimmerG);
  shimmerG.connect(master);
  shimmerOsc.start();
  sustainedNodes.push(shimmerOsc);

  // ── Soft rhythmic pulse (60 BPM heartbeat) ──────────────────────────────────
  function pulse() {
    if (!ambienceActive) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 55;
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(0.038, now + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 0.2);
    ambTimers.push(setTimeout(pulse, 1000 + Math.random() * 200));
  }
  ambTimers.push(setTimeout(pulse, 1500));

  // ── Occasional data blip (UI-like notification sound) ───────────────────────
  function blip() {
    if (!ambienceActive) return;
    const now = audioCtx.currentTime;
    [1046.5, 1318.5].forEach((freq, i) => {
      const t = now + i * 0.06;
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.018, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.14);
    });
    ambTimers.push(setTimeout(blip, 6000 + Math.random() * 14000));
  }
  ambTimers.push(setTimeout(blip, 3000 + Math.random() * 5000));

  // ── Slow chord swell (every ~30s, subtle variation) ──────────────────────────
  function swell() {
    if (!ambienceActive) return;
    const now = audioCtx.currentTime;
    const chords = [[130.81, 164.81, 196.0], [146.83, 174.61, 220.0]];
    const chord = chords[Math.floor(Math.random() * chords.length)];
    chord.forEach(freq => {
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, now);
      env.gain.linearRampToValueAtTime(0.025, now + 4);
      env.gain.setValueAtTime(0.025, now + 8);
      env.gain.linearRampToValueAtTime(0, now + 14);
      osc.connect(env);
      env.connect(master);
      osc.start(now);
      osc.stop(now + 15);
    });
    ambTimers.push(setTimeout(swell, 28000 + Math.random() * 12000));
  }
  ambTimers.push(setTimeout(swell, 8000));
}

export function stopAmbience() {
  ambienceActive = false;
  ambTimers.forEach(t => clearTimeout(t));
  ambTimers.length = 0;
  sustainedNodes.forEach((n) => {
    try { if ("stop" in n) (n as OscillatorNode | AudioBufferSourceNode).stop(); } catch (_) {}
  });
  sustainedNodes = [];
}

export function isAmbiencePlaying(): boolean { return ambienceActive; }

// ─── playCorrect — rich ascending sparkle ──────────────────────────────────────

export function playCorrect() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // Ascending major arpeggio with shimmer overtone
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.09;
      padNote(audioCtx, master, freq, 0.14, 0.012, 0.35, t, "sine");
      // Shimmer harmonic
      padNote(audioCtx, master, freq * 2, 0.025, 0.015, 0.28, t, "sine");
    });
    // Final shimmer burst
    const t = now + notes.length * 0.09;
    padNote(audioCtx, master, 2093, 0.05, 0.01, 0.4, t, "sine");
    addReverb(audioCtx, (() => {
      const dummy = audioCtx.createOscillator();
      dummy.frequency.value = 1000;
      padNote(audioCtx, master, 1046.5, 0.04, 0.01, 0.3, t, "sine");
      return dummy;
    })(), master, 0.12);
  } catch (_) {}
}

// ─── playWrong — clean buzzer ──────────────────────────────────────────────────

export function playWrong() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // Descending minor interval — D then Bb
    [293.66, 233.08].forEach((freq, i) => {
      const t = now + i * 0.15;
      const osc = audioCtx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      const lp = audioCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 700;
      lp.Q.value = 1;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.1, t + 0.018);
      env.gain.setValueAtTime(0.1, t + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(lp);
      lp.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  } catch (_) {}
}

// ─── playLevelComplete — triumphant fanfare ────────────────────────────────────

export function playLevelComplete() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // I → V → I progression with harmony
    const melody = [523.25, 587.33, 659.25, 783.99, 1046.5, 1318.5];
    const harmony = [392.0, 493.88, 523.25, 587.33, 783.99, 1046.5];
    melody.forEach((freq, i) => {
      const t = now + i * 0.13;
      padNote(audioCtx, master, freq,    0.18, 0.02, 0.55, t, "sine");
      padNote(audioCtx, master, harmony[i], 0.10, 0.02, 0.5,  t, "sine");
      // Bell overtone
      padNote(audioCtx, master, freq * 2.75, 0.03, 0.015, 0.35, t, "sine");
    });
    // Final root chord
    const finalT = now + melody.length * 0.13 + 0.05;
    [523.25, 659.25, 783.99, 1046.5].forEach(freq => {
      padNote(audioCtx, master, freq, 0.12, 0.02, 1.0, finalT, "sine");
    });
  } catch (_) {}
}

// ─── playClick — ultra-soft premium tap ────────────────────────────────────────

export function playClick() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.04);
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(0.035, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch (_) {}
}

// ─── playXPGain — XP reward swoosh ────────────────────────────────────────────

export function playXPGain() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // Rising sparkle sweep
    [659.25, 783.99, 1046.5, 1318.5, 1568.0].forEach((freq, i) => {
      const t = now + i * 0.055;
      padNote(audioCtx, master, freq, 0.1, 0.01, 0.22, t, "sine");
    });
  } catch (_) {}
}

// ─── playUnlock — magical chime unlock ───────────────────────────────────────

export function playUnlock() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    const chime = [1174.66, 1396.91, 1568.0, 2093.0];
    chime.forEach((freq, i) => {
      const t = now + i * 0.12;
      padNote(audioCtx, master, freq, 0.12, 0.01, 0.5, t, "sine");
      padNote(audioCtx, master, freq * 1.5, 0.03, 0.01, 0.3, t, "sine");
    });
  } catch (_) {}
}

// ─── playStreak — streak bonus sound ──────────────────────────────────────────

export function playStreak() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const t = now + i * 0.07;
      padNote(audioCtx, master, freq, 0.11, 0.01, 0.28, t, "sine");
    });
    // Sparkle
    padNote(audioCtx, master, 1567.98, 0.07, 0.01, 0.4, now + 0.21, "sine");
  } catch (_) {}
}

// ─── playTradingWin ────────────────────────────────────────────────────────────

export function playTradingWin() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.11;
      padNote(audioCtx, master, freq, 0.14, 0.015, 0.4, t, "sine");
      padNote(audioCtx, master, freq * 2, 0.04, 0.015, 0.3, t, "sine");
    });
  } catch (_) {}
}

// ─── playTradingLoss ───────────────────────────────────────────────────────────

export function playTradingLoss() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    [330.0, 293.66, 261.63, 220.0].forEach((freq, i) => {
      const t = now + i * 0.14;
      padNote(audioCtx, master, freq, 0.1, 0.02, 0.38, t, "triangle");
    });
  } catch (_) {}
}
