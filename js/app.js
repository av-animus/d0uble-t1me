// app.js — clock mode: draws the lights, keeps them on time, and handles taps.
import { GROUPS, clockParts, lightsFor, isNight } from "./time.js";
import { BITSY_SVG, CLOCK_LINES, NIGHT_LINES } from "./bitsy.js";
import { startGame } from "./game.js";
import { makeMathRow, updateMathRow } from "./mathrow.js";

const $ = (id) => document.getElementById(id);

// ---------- 1. Build the lights once ----------
// For each group we remember its light buttons, digit and sum elements,
// so updating the time later is just flipping classes and text.
const ui = {};
for (const [key, values] of Object.entries(GROUPS)) {
  const box = $(`g-${key}`);
  const name = box.dataset.label;
  const row = document.createElement("div");
  row.className = "row";
  const lights = values.map((v) => {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.innerHTML = `<span class="value">${v}</span>`;
    const btn = document.createElement("button");
    btn.className = "light";
    btn.dataset.value = v;
    btn.setAttribute("aria-label", `${name} light worth ${v}`);
    btn.addEventListener("click", () => showBubble(cell, v));
    cell.append(btn);
    row.append(cell);
    return btn;
  });
  const digit = document.createElement("div");
  digit.className = "digit";
  box.append(row, digit);
  // "show my math" lives under the colored block, outside it
  const math = makeMathRow(values);
  box.parentElement.append(math);
  ui[key] = { values, lights, digit, math };
}

// ---------- 2. Bitsy (set up before the first render, which sets her mood) ----------
const bitsyBtn = $("bitsyBtn");
bitsyBtn.innerHTML = BITSY_SVG;
const bitsy = bitsyBtn.querySelector(".bitsy");
let mood = "";
function setBitsyMood(m) {
  mood = m;
  bitsy.classList.toggle("sleepy", m === "sleepy");
}

let lineIndex = 0, speechTimer;
function say(text, ms = 3500) {
  const s = $("speech");
  s.textContent = text;
  s.hidden = false;
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => (s.hidden = true), ms);
}
bitsyBtn.addEventListener("click", () => {
  const lines = mood === "sleepy" ? NIGHT_LINES : CLOCK_LINES;
  say(lines[lineIndex++ % lines.length]);
  if (mood !== "sleepy") {
    bitsy.classList.remove("cheer");
    void bitsy.getBoundingClientRect(); // restart the hop animation
    bitsy.classList.add("cheer");
  }
});

// ---------- 3. Show the time ----------
const SUN = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#f5c542"/><g stroke="#f5c542" stroke-width="2.4" stroke-linecap="round"><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></g></svg>`;
const MOON = `<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="#cfd6ff"/></svg>`;

let lastShown = "";
function render(now = new Date()) {
  const t = clockParts(now);
  const stamp = `${t.hours}:${t.minutes}`;
  if (stamp === lastShown) return; // nothing changed since last check
  lastShown = stamp;

  for (const [key, g] of Object.entries(ui)) {
    const n = t.digits[key];
    const lit = lightsFor(n, g.values);
    lit.forEach((on, i) => {
      g.lights[i].classList.toggle("on", on);
      g.lights[i].setAttribute("aria-pressed", on); // screen readers hear on/off
    });
    g.digit.textContent = n;
    updateMathRow(g.math, g.values, lit);
  }
  $("readout").textContent = `${t.hours}:${String(t.minutes).padStart(2, "0")}`;
  $("ampm").innerHTML = t.isPM ? MOON : SUN;
  $("ampmWord").textContent = t.isPM ? "PM" : "AM";
  setBitsyMood(isNight(now) ? "sleepy" : "");
}

// Check twice a second. Cheap, and it never drifts behind the real minute,
// even after the tablet wakes from sleep.
render();
setInterval(render, 500);
document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });

// ---------- 4. Tap a light: show its value ----------
function showBubble(cell, value) {
  cell.querySelector(".bubble")?.remove();
  const b = document.createElement("div");
  b.className = "bubble";
  b.textContent = value;
  cell.append(b);
  b.addEventListener("animationend", () => b.remove());
}

// ---------- 5. "Show my math" toggle (remembered between visits) ----------
const mathBtn = $("mathBtn");
function setMath(on) {
  document.body.classList.toggle("math", on);
  mathBtn.setAttribute("aria-pressed", on);
  try { localStorage.setItem("dt-math", on ? "1" : "0"); } catch {}
}
let mathSaved = false;
try { mathSaved = localStorage.getItem("dt-math") === "1"; } catch {}
setMath(mathSaved);
mathBtn.addEventListener("click", () => setMath(!document.body.classList.contains("math")));

// The big yellow button starts the game: level 1 the first time, then a level picker.
$("playBtn").addEventListener("click", () => startGame());

// ---------- 6. Keep the screen awake while the clock shows ----------
// Supported on recent iPadOS and Android. If it isn't, the clock still works;
// the screen just dims on its own schedule.
let wakeLock = null;
async function keepAwake() {
  try {
    if ("wakeLock" in navigator && !document.hidden) wakeLock = await navigator.wakeLock.request("screen");
  } catch { /* not allowed here: fine */ }
}
keepAwake();
document.addEventListener("visibilitychange", () => { if (!document.hidden) keepAwake(); });

// ---------- 7. Work offline ----------
// The service worker saves the app's files the first time it loads.
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* preview pages can't use one: fine */ });
}
