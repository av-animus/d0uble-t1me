// sound.js — little sound effects made in code with the Web Audio API.
// No sound files to download, so they work offline and load instantly.

let ctx = null;
let muted = false;
try { muted = localStorage.getItem("dt-muted") === "1"; } catch {}

export const isMuted = () => muted;
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem("dt-muted", m ? "1" : "0"); } catch {}
  if (m && "speechSynthesis" in window) speechSynthesis.cancel();
}

// Browsers only allow sound after a tap, so the audio context starts on first use.
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// One note: a pitch (Hz) that fades out over `dur` seconds, starting `when` seconds from now.
function tone(freq, dur, type = "sine", when = 0, vol = 0.18) {
  if (muted) return;
  const a = audio();
  const t = a.currentTime + when;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  tap: () => tone(700, 0.06, "triangle", 0, 0.12),
  flip: (on) => tone(on ? 880 : 440, 0.08, "square", 0, 0.06),
  right: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, "triangle", i * 0.08)),
  wrong: () => { tone(260, 0.22, "sine", 0, 0.15); tone(220, 0.3, "sine", 0.14, 0.15); },
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.22, "triangle", i * 0.1)),
};
