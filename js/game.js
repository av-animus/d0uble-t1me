// game.js — the learning game. One level runs in phases:
//   fact + toy  ->  practice  ->  mastery quiz  ->  win (joke!)
// A miss on the quiz sends the player back for a little more practice, with no penalty.
import { BITSY_SVG } from "./bitsy.js";
import { sfx, isMuted, setMuted } from "./sound.js";
import { speak, stopSpeaking, isVoiceOff, setVoiceOff } from "./voice.js";
import { JOKES } from "./jokes.js";
import { LEVELS } from "./levels.js";
import { SWITCHES, BULB } from "./switches.js";
import * as progress from "./progress.js";
import { lightsFor } from "./time.js";
import { makeMathRow, updateMathRow } from "./mathrow.js";

const $ = (id) => document.getElementById(id);
const stage = $("stage");
const actions = $("actions");

let level = null;      // the level's data from levels.js
let lastLine = "";     // what Bitsy said last, so tapping her repeats it
let lastTouch = Date.now();
let timers = [];       // pending timeouts, cleared when the phase changes

// ---------- Bitsy ----------
$("gameBitsy").innerHTML = BITSY_SVG;
const bitsy = $("gameBitsy").querySelector(".bitsy");

function say(text) {
  lastLine = text;
  $("gameSpeech").textContent = text;
  speak(text);
}
function cheer() {
  bitsy.classList.remove("cheer");
  void bitsy.getBoundingClientRect(); // restart the animation
  bitsy.classList.add("cheer");
}
$("gameBitsy").addEventListener("click", () => { say(lastLine); cheer(); });

// ---------- small helpers ----------
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function clearTimers() { timers.forEach(clearTimeout); timers = []; }
function setActions(html) { actions.innerHTML = html; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function showStars() { $("starCount").textContent = progress.load().stars; }
function addStar() {
  progress.update((p) => { p.stars += 1; });
  showStars();
  const s = $("stars");
  s.classList.remove("bump"); void s.offsetWidth; s.classList.add("bump");
}

// Progress dots in the header, for practice and quiz: done / current / to do
function setDots(total, done, results = []) {
  $("dots").innerHTML = Array.from({ length: total }, (_, i) => {
    const cls = i < done ? (results[i] === false ? "miss" : "done") : i === done ? "now" : "";
    return `<i class="${cls}"></i>`;
  }).join("");
}

// ---------- debug mode (for grown-ups testing the game) ----------
// Open the app with ?debug at the end of the address to turn it on, and ?debug=0 to turn it off.
// It is remembered on this device. In debug mode every level is unlocked, and a small bar
// lets you jump straight to any part of a level.
const params = new URLSearchParams(location.search);
if (params.has("debug")) localStorage.setItem("dt-debug", params.get("debug") === "0" ? "0" : "1");
const DEBUG = localStorage.getItem("dt-debug") === "1";

function debugBar() {
  if (!DEBUG) return;
  const bar = document.createElement("div");
  bar.className = "debug-bar";
  bar.innerHTML = `<span>Debug</span>
    <button data-go="levels">Levels</button>
    <button data-go="prev">◀ Level</button>
    <button data-go="next">Level ▶</button>
    <button data-go="fact">Fact</button>
    <button data-go="practice">Practice</button>
    <button data-go="quiz">Quiz</button>
    <button data-go="win">Win</button>
    <button data-go="reset">Reset progress</button>`;
  $("game").append(bar);
  document.body.classList.add("debug"); // makes room for the bar at the bottom
  bar.addEventListener("click", (e) => {
    const go = e.target.dataset.go;
    if (!go) return;
    const n = level ? level.n : 1;
    const last = Math.max(...Object.keys(LEVELS).map(Number));
    if (go === "levels") return levelPicker();
    if (go === "reset") { localStorage.removeItem("dt-progress"); showStars(); return levelPicker(); }
    if (go === "prev") return beginLevel(Math.max(1, n - 1));
    if (go === "next") return beginLevel(Math.min(last, n + 1));
    if (!level) beginLevel(1);
    $("levelTitle").textContent = level.title;
    if (go === "fact") factPhase();
    if (go === "practice") practicePhase(level.practiceRounds, true);
    if (go === "quiz") quizIntro();
    if (go === "win") winPhase();
  });
}
debugBar();

// ---------- opening and closing the game ----------
export function startGame(levelNumber) {
  $("screen").hidden = true;
  $("game").hidden = false;
  showStars();
  updateMuteButton();
  lastTouch = Date.now();
  if (levelNumber) return beginLevel(levelNumber);
  // First time: straight into level 1. After that: pick a level.
  if (progress.load().passed.length === 0 && !DEBUG) beginLevel(1);
  else levelPicker();
}

function beginLevel(n) {
  level = LEVELS[n];
  $("levelTitle").textContent = level.title;
  factPhase();
}

// Unlocked levels: level 1, plus any level whose previous level is passed
function levelPicker() {
  clearTimers();
  const p = progress.load();
  $("levelTitle").textContent = "Pick a level";
  $("dots").innerHTML = "";
  stage.innerHTML = `<div class="picker">${Object.values(LEVELS).map((l) => {
    const open = DEBUG || l.n === 1 || p.passed.includes(l.n - 1);
    const done = p.passed.includes(l.n);
    return `<button class="pick ${done ? "done" : ""}" data-n="${l.n}" ${open ? "" : "disabled"}>
      <span class="pick-n">${l.n}</span>
      <span class="pick-lights">${l.values.map(() => "<i></i>").join("")}</span>
      <span class="pick-name">${l.title.split(": ")[1]}</span>
      <span class="pick-state">${done ? "Passed" : open ? "Play" : "Locked"}</span>
    </button>`;
  }).join("")}</div>`;
  const nextUp = Object.values(LEVELS).find((l) => !p.passed.includes(l.n) && (l.n === 1 || p.passed.includes(l.n - 1)));
  say(nextUp ? `Ready for level ${nextUp.n}? Or play one you've already passed!` : "You passed every level so far! Play any one again.");
  setActions("");
  stage.querySelectorAll(".pick").forEach((b) => b.addEventListener("click", () => { sfx.tap(); beginLevel(Number(b.dataset.n)); }));
}

function exitGame() {
  clearTimers();
  stopSpeaking();
  $("game").hidden = true;
  $("screen").hidden = false;
}
$("homeBtn").addEventListener("click", exitGame);

// Back to the clock after 3 minutes with no taps (from the original state diagram)
$("game").addEventListener("pointerdown", () => (lastTouch = Date.now()));
setInterval(() => {
  if (!$("game").hidden && Date.now() - lastTouch > 3 * 60 * 1000) exitGame();
}, 10000);

// ---------- two separate switches: Bitsy's voice, and sound effects ----------
function updateMuteButton() {
  const m = isMuted();
  $("muteBtn").setAttribute("aria-label", m ? "Sound effects off. Tap to turn on" : "Sound effects on. Tap to turn off");
  $("muteBtn").setAttribute("aria-pressed", !m);
  $("muteBtn").classList.toggle("off", m);
  const v = isVoiceOff();
  $("voiceBtn").setAttribute("aria-label", v ? "Bitsy's voice off. Tap to turn on" : "Bitsy's voice on. Tap to turn off");
  $("voiceBtn").setAttribute("aria-pressed", !v);
  $("voiceBtn").classList.toggle("off", v);
}
$("muteBtn").addEventListener("click", () => { setMuted(!isMuted()); updateMuteButton(); if (!isMuted()) sfx.tap(); });
$("voiceBtn").addEventListener("click", () => { setVoiceOff(!isVoiceOff()); updateMuteButton(); if (!isVoiceOff()) speak("Hi! I'm talking again."); });

// ---------- phase 1: Bitsy's bit of fact + a "try it yourself" toy ----------
function factPhase() {
  clearTimers();
  $("dots").innerHTML = "";
  stage.innerHTML = `<div class="fact-card"><span class="tag">Bitsy's bit of fact</span><p>${level.fact}</p></div><div id="toy" class="toy"></div>`;
  setActions(`<button class="big-btn" id="toPractice">Let's practice</button>`);
  say(level.fact);
  progress.update((p) => { if (!p.facts.includes(level.n)) p.facts.push(level.n); });
  const toyDone = () => { $("toPractice").classList.add("pulse"); cheer(); };
  TOYS[level.toy]($("toy"), toyDone);
  $("toPractice").addEventListener("click", () => { sfx.tap(); practicePhase(level.practiceRounds, true); });
}

const TOYS = {
  // Level 1: four kinds of switches, each a bulb that shows 1 or 0
  switches(box, done) {
    const flipped = new Set();
    box.innerHTML = `<div class="switches">
      ${SWITCHES.map((s) => `
        <div class="sw-card" data-id="${s.id}">
          ${BULB}
          <button class="sw sw-${s.id}" aria-pressed="false" aria-label="${s.name}">${s.svg}</button>
          <div class="sw-name">${s.name}</div>
          <div class="bit">0</div>
        </div>`).join("")}
    </div>`;
    box.querySelectorAll(".sw-card").forEach((card) => {
      card.querySelector(".sw").addEventListener("click", (e) => {
        const on = !card.classList.contains("on");
        card.classList.toggle("on", on);
        e.currentTarget.setAttribute("aria-pressed", on);
        card.querySelector(".bit").textContent = on ? "1" : "0";
        sfx.flip(on);
        flipped.add(card.dataset.id);
        if (flipped.size === SWITCHES.length) {
          say("You tried them all! Every switch is either on or off. That's 1 or 0.");
          done();
        } else {
          say(on ? "On! That's a 1." : "Off! That's a 0.");
        }
      });
    });
  },

  // Level 2: two lamps. Find every pattern they can make; Bitsy counts them.
  patterns(box, done) {
    const vals = level.values;                       // [2, 1]
    const all = 2 ** vals.length;                    // 4 patterns
    const found = new Set();
    const state = vals.map(() => false);
    const bitsOf = (st) => st.map((b) => (b ? "1" : "0")).join("");
    const numOf = (st) => st.reduce((sum, b, i) => sum + (b ? vals[i] : 0), 0);
    box.innerHTML = `
      <div class="lamps">
        ${vals.map((v, i) => `
          <div class="lamp-card"><div class="value">${v}</div>
            <button class="lamp" data-i="${i}" aria-pressed="false" aria-label="Lamp worth ${v}">${BULB}</button>
          </div>`).join("")}
        <div class="lamp-now"><div class="bits" id="nowBits">${bitsOf(state)}</div><div class="eq" id="nowNum">= 0</div></div>
      </div>
      <div class="shelf" aria-label="Patterns found">
        ${Array.from({ length: all }, (_, n) => `<div class="slot" data-n="${n}"><span class="bits">??</span><span class="eq"></span></div>`).join("")}
      </div>
      <div class="doubling"><span><b>1 light</b> = 2 patterns</span><span class="arrow">&rarr;</span><span><b>2 lights</b> = 4 patterns</span></div>`;
    const record = () => {
      const bits = bitsOf(state), n = numOf(state);
      $("nowBits").textContent = bits;
      $("nowNum").textContent = `= ${n}`;
      if (found.has(bits)) return say(`${bits.split("").join(" ")}. That's ${n}. You found that one already!`);
      found.add(bits);
      const slot = box.querySelector(`.slot[data-n="${n}"]`);
      slot.classList.add("found");
      slot.innerHTML = `<span class="bits">${bits}</span><span class="eq">= ${n}</span>`;
      if (found.size === all) {
        say(`You found all ${all}! Two lights make 4 patterns, so you can count from 0 to 3.`);
        sfx.right();
        done();
      } else {
        say(`New pattern! ${bits.split("").join(" ")} is ${n}. ${all - found.size} to go.`);
      }
    };
    box.querySelectorAll(".lamp").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.i);
      state[i] = !state[i];
      b.classList.toggle("on", state[i]);
      b.setAttribute("aria-pressed", state[i]);
      sfx.flip(state[i]);
      record();
    }));
    // all-off (00 = 0) counts as found from the start, so kids see it's a pattern too
    later(() => { found.add(bitsOf(state)); const s0 = box.querySelector('.slot[data-n="0"]'); s0.classList.add("found"); s0.innerHTML = `<span class="bits">${bitsOf(state)}</span><span class="eq">= 0</span>`; }, 0);
  },
};

// ---------- the light board used by practice and the quiz ----------
// Lights are worth level.values (biggest on the left). Returns helpers to read it.
function board({ prompt, lights, canTap, showMath, isNew }) {
  const vals = level.values;
  stage.innerHTML = `
    <div class="prompt">${prompt}</div>
    <div class="unit solo-unit"><div class="group hours solo">
      <div class="row">
        ${vals.map((v, i) => `
          <div class="cell ${isNew && i === 0 && vals.length > 1 ? "new-light" : ""}"><span class="value">${v}</span>
            <button class="light big ${lights[i] ? "on" : ""}" data-i="${i}" aria-pressed="${lights[i]}" aria-label="Light worth ${v}" ${canTap ? "" : "disabled"}></button>
          </div>`).join("")}
      </div>
      <div class="digit" id="soloDigit">&nbsp;</div>
    </div></div>`;
  const els = [...stage.querySelectorAll(".light")];
  const read = () => els.reduce((sum, el, i) => sum + (el.classList.contains("on") ? vals[i] : 0), 0);
  const mathText = () => {
    const used = vals.filter((v, i) => els[i].classList.contains("on"));
    return used.length > 1 ? `${used.join(" + ")} = ${read()}` : String(read());
  };
  // the arrows-and-addition row under the block (practice only, and only with 2+ lights)
  let math = null;
  if (vals.length > 1) { math = makeMathRow(vals); stage.querySelector(".solo-unit").append(math); math.classList.toggle("hide", !showMath); }
  const showSum = () => { if (math) updateMathRow(math, vals, els.map((el) => el.classList.contains("on"))); };
  showSum();
  if (canTap) {
    els.forEach((el) => el.addEventListener("click", () => {
      const on = !el.classList.contains("on");
      el.classList.toggle("on", on);
      el.setAttribute("aria-pressed", on);
      sfx.flip(on);
      showSum();
    }));
  }
  const set = (n) => { lightsFor(n, vals).forEach((on, i) => { els[i].classList.toggle("on", on); els[i].setAttribute("aria-pressed", on); }); showSum(); };
  const reveal = () => { if (math) { math.classList.remove("hide"); showSum(); } };
  return { els, read, set, mathText, reveal };
}

// Build a mixed list of questions: "make" a number, or "read" the lights.
// Answers spread over the level's range so every number comes up.
function makeQuestions(n) {
  const [lo, hi] = level.range;
  const nums = shuffle(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
  return shuffle(Array.from({ length: n }, (_, i) => ({ type: i % 2 ? "read" : "make", answer: nums[i % nums.length] })));
}

// Ask one question. `hints` = practice mode (sums shown, second try, then the answer).
function ask(q, hints, isNew, done) {
  let tries = 0;
  const one = level.values.length === 1;
  const rightLine = () => one
    ? (q.answer === 1 ? "Yes! The light is on, so it's 1." : "Yes! The light is off, so it's 0.")
    : `Yes! ${b.mathText()}.`;
  const finish = (ok) => {
    if (ok) {
      sfx.right(); cheer(); addStar();
      $("soloDigit").textContent = q.answer;
      b.reveal();
      say(rightLine());
    }
    setActions("");
    later(() => done(ok), ok ? 1700 : 2800);
  };
  const miss = () => {
    tries++;
    sfx.wrong();
    if (hints && tries < 2) {
      say(one ? "Not quite! Remember: lit up means 1, dark means 0. Try again!"
              : "Not quite! Add up the numbers over the lit lights. Try again!");
      b.els.forEach((el) => el.classList.add("blink"));
      later(() => b.els.forEach((el) => el.classList.remove("blink")), 900);
      return;
    }
    if (hints) {
      b.set(q.answer);
      $("soloDigit").textContent = q.answer;
      b.reveal();
      say(one ? `Here's ${q.answer}: the light is ${q.answer ? "on" : "off"}. You'll get the next one!`
              : `Here's ${q.answer}: ${b.mathText()}. You'll get the next one!`);
    } else {
      say("Hmm, not that one. Keep going!");
    }
    finish(false);
  };

  const vals = level.values;
  let b;
  if (q.type === "make") {
    // start from a different pattern than the answer so there's something to do
    let start;
    do { start = Math.floor(Math.random() * (2 ** vals.length)); } while (start === q.answer || start > level.range[1] && vals.length > 1);
    b = board({ prompt: `Make the number <b>${q.answer}</b>`, lights: lightsFor(start, vals), canTap: true, showMath: hints, isNew });
    say(isNew ? `Meet the new light! It's worth ${vals[0]}. Now make the number ${q.answer}.`
              : `Make the number ${q.answer}. Tap the lights, then press check.`);
    setActions(`<button class="big-btn" id="check">Check</button>`);
    $("check").addEventListener("click", () => (b.read() === q.answer ? finish(true) : miss()));
  } else {
    b = board({ prompt: "What number is this?", lights: lightsFor(q.answer, vals), canTap: false, showMath: false, isNew });
    say(isNew ? `Meet the new light! It's worth ${vals[0]}. What number is this?` : "What number are the lights showing?");
    const [lo, hi] = level.range;
    setActions(Array.from({ length: hi - lo + 1 }, (_, i) => `<button class="answer" data-n="${lo + i}">${lo + i}</button>`).join(""));
    actions.querySelectorAll(".answer").forEach((btn) =>
      btn.addEventListener("click", () => (Number(btn.dataset.n) === q.answer ? finish(true) : miss())));
  }
}

// ---------- phase 2: practice ----------
function practicePhase(rounds, first = false) {
  clearTimers();
  const qs = makeQuestions(rounds);
  let i = 0;
  const next = () => {
    if (i === qs.length) return quizIntro();
    setDots(qs.length, i);
    const isNew = first && i === 0;
    ask(qs[i++], true, isNew, next);
  };
  next();
}

// ---------- phase 3: mastery quiz ----------
function quizIntro() {
  clearTimers();
  $("dots").innerHTML = "";
  const { questions, toPass } = level.quiz;
  const rule = toPass === questions ? "Get them all right to pass." : `Get ${toPass} right to pass.`;
  stage.innerHTML = `<div class="banner"><span class="tag">Quiz time</span><h3>${questions} questions</h3><p>No hints this time. ${rule} You've got this!</p></div>`;
  say(`Quiz time! ${questions} questions, no hints. ${rule} You've got this!`);
  setActions(`<button class="big-btn pulse" id="startQuiz">Start the quiz</button>`);
  $("startQuiz").addEventListener("click", () => { sfx.tap(); quizPhase(); });
}

function quizPhase() {
  clearTimers();
  const qs = makeQuestions(level.quiz.questions);
  const results = [];
  const next = (ok) => {
    if (ok !== undefined) results.push(ok);
    if (results.length === qs.length) {
      const right = results.filter(Boolean).length;
      return right >= level.quiz.toPass ? winPhase() : tryAgainPhase(right);
    }
    setDots(qs.length, results.length, results);
    ask(qs[results.length], false, false, next);
  };
  next();
}

function tryAgainPhase(right) {
  stage.innerHTML = `<div class="banner"><span class="tag">So close</span><h3>${right} of ${level.quiz.questions}</h3><p>A little more practice, then try again.</p></div>`;
  say(`You got ${right} of ${level.quiz.questions}. So close! Let's practice a little more and try again.`);
  setActions(`<button class="big-btn" id="morePractice">Practice more</button>`);
  $("morePractice").addEventListener("click", () => practicePhase(2));
}

// ---------- phase 4: win! ----------
function winPhase() {
  clearTimers();
  $("dots").innerHTML = "";
  const joke = JOKES.find((j) => j.id === level.joke);
  progress.update((p) => {
    if (!p.passed.includes(level.n)) p.passed.push(level.n);
    if (!p.jokes.includes(joke.id)) p.jokes.push(joke.id);
  });
  sfx.win(); cheer();
  const confetti = Array.from({ length: 36 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 0.6).toFixed(2)}s;background:${["#f5e27a", "#557d18", "#2f55a4", "#ff9fb8", "#bdf0ff"][i % 5]}"></i>`).join("");
  stage.innerHTML = `
    <div class="confetti" aria-hidden="true">${confetti}</div>
    <div class="banner win"><span class="tag">Level ${level.n} passed!</span><h3>${level.winLine}</h3>
      <div class="joke"><p class="q">${joke.q}</p><p class="a" id="punch" hidden>${joke.a}</p></div>
    </div>`;
  say(`You did it! Here's a joke for you. ${joke.q}`);
  setActions(`<button class="big-btn pulse" id="tellMe">Tell me!</button>`);
  $("tellMe").addEventListener("click", () => {
    $("punch").hidden = false;
    say(joke.a);
    sfx.right(); cheer();
    const nextLevel = LEVELS[level.n + 1];
    setActions(`
      <button class="big-btn ghost" id="openBook">Bitsy's book</button>
      ${nextLevel ? `<button class="big-btn" id="nextLevel">Level ${level.n + 1}</button>` : `<button class="big-btn" id="backClock">Back to the clock</button>`}`);
    $("openBook").addEventListener("click", openBook);
    if (nextLevel) $("nextLevel").addEventListener("click", () => startGame(level.n + 1));
    else {
      $("backClock").addEventListener("click", exitGame);
      later(() => say(`Level ${level.n + 1} is coming soon!`), 3500);
    }
  });
}

// ---------- Bitsy's book: jokes and facts you've unlocked ----------
function openBook() {
  const p = progress.load();
  const jokes = JOKES.filter((j) => p.jokes.includes(j.id));
  const facts = Object.entries(LEVELS).filter(([n]) => p.facts.includes(Number(n)));
  $("bookBody").innerHTML = `
    <h3>Jokes <small>${jokes.length} of ${JOKES.length} found</small></h3>
    ${jokes.length ? jokes.map((j) => `<div class="entry"><b>${j.q}</b><br>${j.a}</div>`).join("") : "<p>Pass a level to unlock a joke!</p>"}
    <h3>Bits of fact</h3>
    ${facts.map(([, l]) => `<div class="entry">${l.fact}</div>`).join("") || "<p>Start a level to find one!</p>"}`;
  $("book").showModal();
}
$("bookBtn").addEventListener("click", openBook);
$("closeBook").addEventListener("click", () => $("book").close());
