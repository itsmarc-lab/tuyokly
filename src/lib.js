// Shares draw limits, visual helpers, random selection, sound, and vibration.
export const MAX_ENTRIES = 50;
export const MAX_CHARS = 20;
// tick times in seconds, spreading out as the spin slows down
export const tickTimes = seconds => {
  const n = Math.round(seconds * 8);
  return Array.from({ length: n }, (_, i) => seconds * (1 - Math.cbrt(1 - i / n)));
};
export const COLORS = ['#8B5CF6', '#EC4899', '#FBBF24', '#22D3EE'];
export const textOn = i => (i % 4 < 2 ? '#fff' : '#1E0B36');
// avoids two same-colored neighbors where the last slice meets the first
export const colorIndex = (i, n) => (n > 1 && i === n - 1 && i % 4 === 0 ? 1 : i % 4);

const segmenter = new Intl.Segmenter();
export const chars = text => [...segmenter.segment(text)].map(s => s.segment);
export const short = (text, max) => {
  const c = chars(text);
  return c.length > max ? c.slice(0, max - 1).join('') + '…' : text;
};

export function createId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

// unbiased random integer from 0 to n - 1
export function randomIndex(n) {
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
}

export function vibrate(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(pattern);
  }
}

export function startSpinVibration() {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return () => {};
  const timer = setInterval(() => vibrate(20), 350);
  return () => clearInterval(timer);
}

let ctx;
function beep(freq, at, length = 0.04) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = freq;
  osc.type = 'triangle';
  gain.gain.setValueAtTime(0.15, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}
// Sounds are generated in the browser, so they also work offline.
export function prepareSound() {
  ctx ??= new AudioContext();
  ctx.resume();
}
export function playTick() {
  beep(650, ctx.currentTime, 0.025);
}
export function playSpin(seconds) {
  prepareSound();
  tickTimes(seconds).forEach(t => beep(650, ctx.currentTime + t));
}
export function playWin() {
  if (!ctx) return;
  [523, 659, 784, 1047].forEach((f, i) => beep(f, ctx.currentTime + i * 0.12, 0.3));
}
