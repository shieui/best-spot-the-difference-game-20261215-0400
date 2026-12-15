// Double Take — sound effects synthesised with WebAudio oscillators.
// No audio files: every blip is a short envelope over a sine or triangle wave.

let context = null;
let muted = false;

/** Create (or resume) the audio context. Safe to call on every gesture. */
export function unlockAudio() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, startIn, duration, type = 'sine', volume = 0.16) {
  if (!context || muted) return;
  const t0 = context.currentTime + startIn;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

/** A bright two-note chime; the pitch climbs with the combo streak. */
export function playFind(combo) {
  const base = 660 * Math.pow(2, Math.min(combo, 8) / 12);
  tone(base, 0, 0.16, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.22, 'sine', 0.16);
  tone(base * 2, 0.14, 0.26, 'triangle', 0.10);
}

/** A dull buzz for a wrong click. */
export function playWrong() {
  tone(150, 0, 0.20, 'sawtooth', 0.07);
  tone(112, 0.02, 0.24, 'sawtooth', 0.06);
}

/** A soft sparkle arpeggio when a hint is spent. */
export function playHint() {
  [880, 1174, 1568].forEach((freq, i) => tone(freq, i * 0.08, 0.24, 'triangle', 0.11));
}

/** One dry tick of the low-time clock. */
export function playTick() {
  tone(1180, 0, 0.05, 'square', 0.035);
}

/** A little fanfare for finishing a scene. */
export function playSceneComplete() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.11, 0.34, 'triangle', 0.15));
  tone(1318, 0.46, 0.5, 'sine', 0.13);
}

/** A descending sigh when time or strikes run out. */
export function playGameOver() {
  [392, 330, 262, 196].forEach((freq, i) => tone(freq, i * 0.16, 0.36, 'triangle', 0.13));
}

/** A click for buttons and menu moves. */
export function playClick() {
  tone(740, 0, 0.07, 'triangle', 0.09);
}
