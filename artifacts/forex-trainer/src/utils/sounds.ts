// ─── Web Audio Jungle Sound Engine ────────────────────────────────────────────
// Pure synthesis — no external audio files required.

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let ambienceActive = false;
let sustainedNodes: (AudioBufferSourceNode | OscillatorNode)[] = [];
let cricketTimer: ReturnType<typeof setTimeout> | null = null;
let birdTimer: ReturnType<typeof setTimeout> | null = null;
let frogTimer: ReturnType<typeof setTimeout> | null = null;

// ─── Context ──────────────────────────────────────────────────────────────────

function getCtx(): AudioContext {
  if (!ctx || ctx.state === "closed") {
    ctx = new AudioContext();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.75;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function getMaster(): GainNode {
  getCtx();
  return masterGain!;
}

// ─── White noise buffer ───────────────────────────────────────────────────────

function createNoise(audioCtx: AudioContext, secs: number): AudioBuffer {
  const rate = audioCtx.sampleRate;
  const buf = audioCtx.createBuffer(1, rate * secs, rate);
  const data = buf.getChannelData(0);
  // Pink-ish noise: blend white noise across octaves
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < data.length; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  return buf;
}

// ─── Ambience start / stop ────────────────────────────────────────────────────

export function startAmbience() {
  if (ambienceActive) return;
  ambienceActive = true;
  const audioCtx = getCtx();
  const master = getMaster();

  // ── Wind rustling (looped pink noise through bandpass) ──────────────────────
  const noiseBuf = createNoise(audioCtx, 4);
  const windSrc = audioCtx.createBufferSource();
  windSrc.buffer = noiseBuf;
  windSrc.loop = true;

  const windFilter = audioCtx.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.value = 350;
  windFilter.Q.value = 0.6;

  const windGain = audioCtx.createGain();
  windGain.gain.value = 0.05;

  windSrc.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(master);
  windSrc.start();
  sustainedNodes.push(windSrc);

  // ── Deep rumble for atmosphere ──────────────────────────────────────────────
  const rumble = audioCtx.createOscillator();
  rumble.type = "sine";
  rumble.frequency.value = 48;
  const rumbleGain = audioCtx.createGain();
  rumbleGain.gain.value = 0.018;
  rumble.connect(rumbleGain);
  rumbleGain.connect(master);
  rumble.start();
  sustainedNodes.push(rumble);

  // ── Leaf-rustle texture (higher bandpass noise) ─────────────────────────────
  const leafSrc = audioCtx.createBufferSource();
  leafSrc.buffer = noiseBuf;
  leafSrc.loop = true;
  const leafFilter = audioCtx.createBiquadFilter();
  leafFilter.type = "bandpass";
  leafFilter.frequency.value = 1800;
  leafFilter.Q.value = 1.2;
  const leafGain = audioCtx.createGain();
  leafGain.gain.value = 0.012;
  leafSrc.connect(leafFilter);
  leafFilter.connect(leafGain);
  leafGain.connect(master);
  leafSrc.start();
  sustainedNodes.push(leafSrc);

  // ── Cricket chirps ─────────────────────────────────────────────────────────
  function chirp() {
    if (!ambienceActive) return;
    const now = audioCtx.currentTime;
    const repeats = 2 + Math.floor(Math.random() * 3);
    for (let r = 0; r < repeats; r++) {
      const t = now + r * 0.055;
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = 4100 + Math.random() * 600;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.055, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.06);
    }
    cricketTimer = setTimeout(chirp, 400 + Math.random() * 1400);
  }
  chirp();

  // ── Bird calls ─────────────────────────────────────────────────────────────
  function bird() {
    if (!ambienceActive) return;
    const now = audioCtx.currentTime;
    const baseFreq = 550 + Math.random() * 300;
    const notes = 2 + Math.floor(Math.random() * 3);
    for (let n = 0; n < notes; n++) {
      const t = now + n * 0.18;
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      const f0 = baseFreq + Math.random() * 150;
      const f1 = f0 + 150 + Math.random() * 200;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.linearRampToValueAtTime(f1, t + 0.09);
      osc.frequency.linearRampToValueAtTime(f0, t + 0.17);
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.048, t + 0.025);
      env.gain.setValueAtTime(0.048, t + 0.12);
      env.gain.linearRampToValueAtTime(0, t + 0.17);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.2);
    }
    birdTimer = setTimeout(bird, 5000 + Math.random() * 11000);
  }
  birdTimer = setTimeout(bird, 2000 + Math.random() * 4000);

  // ── Frog/deep croak ────────────────────────────────────────────────────────
  function frog() {
    if (!ambienceActive) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "square";
    osc.frequency.value = 90 + Math.random() * 40;
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(0.04, now + 0.02);
    env.gain.setValueAtTime(0.04, now + 0.12);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    const lp = audioCtx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 300;
    osc.connect(lp);
    lp.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 0.25);
    frogTimer = setTimeout(frog, 7000 + Math.random() * 16000);
  }
  frogTimer = setTimeout(frog, 4000 + Math.random() * 6000);
}

export function stopAmbience() {
  ambienceActive = false;
  if (cricketTimer) clearTimeout(cricketTimer);
  if (birdTimer) clearTimeout(birdTimer);
  if (frogTimer) clearTimeout(frogTimer);
  cricketTimer = null;
  birdTimer = null;
  frogTimer = null;
  sustainedNodes.forEach((n) => {
    try { n.stop(); } catch (_) {}
  });
  sustainedNodes = [];
}

export function isAmbiencePlaying(): boolean {
  return ambienceActive;
}

// ─── One-shot effects ─────────────────────────────────────────────────────────

export function playCorrect() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // Ascending jungle-green arpeggio: C5 → E5 → G5 → C6
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.1;
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.15, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  } catch (_) {}
}

export function playWrong() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // Low descending buzz
    [280, 220].forEach((freq, i) => {
      const t = now + i * 0.14;
      const osc = audioCtx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      const lp = audioCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 600;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.09, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(lp);
      lp.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  } catch (_) {}
}

export function playLevelComplete() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    // Triumphant fanfare
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      const t = now + i * 0.13;
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.18, t + 0.02);
      env.gain.setValueAtTime(0.18, t + 0.1);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  } catch (_) {}
}

export function playClick() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = 900;
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(0.04, now + 0.005);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 0.06);
  } catch (_) {}
}

export function playTradingWin() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    [392, 523.25, 659.25, 783.99].forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = audioCtx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.14, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  } catch (_) {}
}

export function playTradingLoss() {
  try {
    const audioCtx = getCtx();
    const master = getMaster();
    const now = audioCtx.currentTime;
    [330, 277.18, 220].forEach((freq, i) => {
      const t = now + i * 0.15;
      const osc = audioCtx.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = freq;
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(0.1, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(env);
      env.connect(master);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  } catch (_) {}
}
