// All sound is synthesised with WebAudio: no audio files, no network.
// One job: wind ambience, gull cries and the little chimes the game plays.
let audioContext = null;
let muted = false;
let windNodes = null;

function ensureContext() {
  if (audioContext === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (windNodes) windNodes.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

// A soft looping wind made of filtered noise. Starts on the first click.
export function startWind() {
  const ctx = ensureContext();
  if (!ctx || windNodes) return;
  const length = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = muted ? 0 : 0.05;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  windNodes = { source, gain };
  // The wind breathes: its filter slowly opens and closes.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
}

function tone(frequency, seconds, type, volume, when = 0) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noiseBurst(seconds, volume, frequency = 1200) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  const gain = ctx.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
}

export function playPickup() {
  tone(660, 0.12, 'sine', 0.16);
  tone(990, 0.18, 'sine', 0.14, 0.08);
}

export function playClick() {
  tone(520, 0.06, 'triangle', 0.1);
}

export function playTalk() {
  tone(330, 0.08, 'sine', 0.08);
  tone(392, 0.08, 'sine', 0.08, 0.07);
}

export function playDoorCreak() {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(90, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(160, ctx.currentTime + 0.5);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.6);
}

// Water lapping at the jetty: a low wash of noise that falls away.
export function playSplash() {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const length = Math.floor(ctx.sampleRate * 0.7);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(900, ctx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.6);
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  tone(196, 0.25, 'sine', 0.06, 0.05);
}

// The telescope's brass click as Wren swings it round to the ship.
export function playTelescope() {
  tone(880, 0.07, 'triangle', 0.1);
  tone(1175, 0.1, 'triangle', 0.1, 0.08);
}

export function playMatchStrike() {
  noiseBurst(0.25, 0.22, 2600);
  tone(180, 0.3, 'sine', 0.1, 0.05);
}

export function playLampLit() {
  tone(523, 0.25, 'sine', 0.14);
  tone(659, 0.25, 'sine', 0.14, 0.12);
  tone(784, 0.4, 'sine', 0.14, 0.24);
}

export function playGullCry() {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const start = ctx.currentTime;
  osc.frequency.setValueAtTime(1400, start);
  osc.frequency.linearRampToValueAtTime(900, start + 0.18);
  osc.frequency.linearRampToValueAtTime(1500, start + 0.3);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.05, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 0.4);
}

export function playWinFanfare() {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((note, i) => tone(note, 0.35, 'triangle', 0.16, i * 0.16));
}

export function playFailHorn() {
  tone(196, 0.7, 'sawtooth', 0.08);
  tone(147, 0.9, 'sawtooth', 0.08, 0.5);
}
