// All sound is synthesised with WebAudio: no audio files, no network.
// One job: wind ambience, gull cries, distant thunder and the little chimes.
let audioCtx = null;
let muted = false;
let wind = null;

function ensureAudio() {
  if (audioCtx === null) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === 'suspended') void audioCtx.resume();
  return audioCtx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (wind) wind.gain.gain.value = muted ? 0 : 0.05;
  return muted;
}

// A soft looping wind made of filtered noise. Starts on the first click.
export function startWind() {
  const ctx = ensureAudio();
  if (!ctx || wind) return;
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
  wind = { source, gain };
  // The wind breathes: its filter slowly opens and closes.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
}

function note(frequency, seconds, type, volume, when = 0) {
  const ctx = ensureAudio();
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

function burst(seconds, volume, frequency = 1200) {
  const ctx = ensureAudio();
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
  note(660, 0.12, 'sine', 0.16);
  note(990, 0.18, 'sine', 0.14, 0.08);
}

export function playClick() {
  note(520, 0.06, 'triangle', 0.1);
}

export function playTalk() {
  note(330, 0.08, 'sine', 0.08);
  note(392, 0.08, 'sine', 0.08, 0.07);
}

export function playDoorCreak() {
  const ctx = ensureAudio();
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

// Distant thunder: a low rumble that rolls in and fades, with a crack first.
export function playThunder() {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  burst(0.18, 0.2, 900);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(70, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 1.4);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 220;
  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 1.6);
}

// A single drip in the cellar: a short falling sine, quiet on purpose.
export function playDrip() {
  const ctx = ensureAudio();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  const start = ctx.currentTime;
  osc.frequency.setValueAtTime(620, start);
  osc.frequency.exponentialRampToValueAtTime(240, start + 0.12);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.05, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + 0.2);
}

// Water lapping at the jetty: a low wash of noise that falls away.
export function playSplash() {
  const ctx = ensureAudio();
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
  note(196, 0.25, 'sine', 0.06, 0.05);
}

// The telescope's brass click as Wren swings it round to the ship.
export function playTelescope() {
  note(880, 0.07, 'triangle', 0.1);
  note(1175, 0.1, 'triangle', 0.1, 0.08);
}

// The flag snapping up the pole: a rising pair of notes.
export function playFlag() {
  note(784, 0.1, 'triangle', 0.12);
  note(1047, 0.16, 'triangle', 0.12, 0.09);
}

export function playMatchStrike() {
  burst(0.25, 0.22, 2600);
  note(180, 0.3, 'sine', 0.1, 0.05);
}

export function playLampLit() {
  note(523, 0.25, 'sine', 0.14);
  note(659, 0.25, 'sine', 0.14, 0.12);
  note(784, 0.4, 'sine', 0.14, 0.24);
}

export function playGullCry() {
  const ctx = ensureAudio();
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
  notes.forEach((pitch, i) => note(pitch, 0.35, 'triangle', 0.16, i * 0.16));
}

export function playFailHorn() {
  note(196, 0.7, 'sawtooth', 0.08);
  note(147, 0.9, 'sawtooth', 0.08, 0.5);
}
