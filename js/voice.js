// voice.js — Bitsy talks using the tablet's built-in text-to-speech.
// Everything she says is also shown in a speech bubble, so it works with sound off too.

// Bitsy's voice has its own mute, separate from the sound effects.
let voiceOff = false;
try { voiceOff = localStorage.getItem("dt-voice-off") === "1"; } catch {}
export const isVoiceOff = () => voiceOff;
export function setVoiceOff(off) {
  voiceOff = off;
  try { localStorage.setItem("dt-voice-off", off ? "1" : "0"); } catch {}
  if (off && "speechSynthesis" in window) speechSynthesis.cancel();
}

let voice = null;
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const voices = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.startsWith("en"));
  // Friendlier voices first when the tablet has them; otherwise any English voice.
  const liked = ["Samantha", "Karen", "Moira", "Google US English", "Microsoft Aria", "Microsoft Jenny"];
  voice = voices.find((v) => liked.some((n) => v.name.includes(n))) || voices[0] || null;
}
if ("speechSynthesis" in window) {
  pickVoice();
  speechSynthesis.addEventListener?.("voiceschanged", pickVoice);
}

export function speak(text) {
  if (voiceOff || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.rate = 0.95;   // a touch slower for young listeners
  u.pitch = 1.35;  // a little higher: Bitsy is small
  speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
