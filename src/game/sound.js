const MUTED_KEY = 'pantrychase.muted';

let ctx = null;
let masterGain = null;
let muted = loadMutedPref();

let musicOsc1 = null;
let musicOsc2 = null;
let musicGain = null;
let musicLfo = null;
let musicLfoGain = null;
let musicPlaying = false;

function loadMutedPref() {
  return localStorage.getItem(MUTED_KEY) === '1';
}

function ensureCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = muted ? 0 : 1;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function isSoundMuted() {
  return muted;
}

export function setSoundMuted(value) {
  muted = value;
  localStorage.setItem(MUTED_KEY, value ? '1' : '0');
  if (masterGain) {
    const c = ensureCtx();
    masterGain.gain.setTargetAtTime(value ? 0 : 1, c.currentTime, 0.02);
  }
}

export function toggleSoundMuted() {
  setSoundMuted(!muted);
  return muted;
}

export function playCrumbSound() {
  const c = ensureCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(880, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(1400, c.currentTime + 0.06);
  gain.gain.setValueAtTime(0.35, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
  osc.connect(gain).connect(masterGain);
  osc.start();
  osc.stop(c.currentTime + 0.09);
}

export function playCatchSound() {
  const c = ensureCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(320, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(50, c.currentTime + 0.6);
  gain.gain.setValueAtTime(0.4, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.65);
  osc.connect(gain).connect(masterGain);
  osc.start();
  osc.stop(c.currentTime + 0.7);
}

export function startBackgroundMusic() {
  if (musicPlaying) return;
  const c = ensureCtx();
  musicPlaying = true;

  musicGain = c.createGain();
  musicGain.gain.value = 0.1;
  musicGain.connect(masterGain);

  musicOsc1 = c.createOscillator();
  musicOsc1.type = 'sine';
  musicOsc1.frequency.value = 220;

  musicOsc2 = c.createOscillator();
  musicOsc2.type = 'sine';
  musicOsc2.frequency.value = 220 * 1.5;

  musicOsc1.connect(musicGain);
  musicOsc2.connect(musicGain);

  musicLfo = c.createOscillator();
  musicLfo.frequency.value = 0.15;
  musicLfoGain = c.createGain();
  musicLfoGain.gain.value = 0.02;
  musicLfo.connect(musicLfoGain);
  musicLfoGain.connect(musicGain.gain);

  musicOsc1.start();
  musicOsc2.start();
  musicLfo.start();
}

export function stopBackgroundMusic() {
  if (!musicPlaying) return;
  musicPlaying = false;
  [musicOsc1, musicOsc2, musicLfo].forEach((o) => {
    try {
      o.stop();
    } catch {
      // already stopped
    }
  });
  musicOsc1 = null;
  musicOsc2 = null;
  musicGain = null;
  musicLfo = null;
  musicLfoGain = null;
}
