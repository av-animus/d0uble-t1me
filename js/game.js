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

// ---------- opening and closing the game ----------
export function startGame(levelNumber = 1) {
  level = LEVELS[levelNumber];
  $("screen").hidden = true;
  $("game").hidden = false;
  $("levelTitle").textContent = level.title;
  showStars();
  updateMuteButton();
  lastTouch = Date.now();
  factPhase();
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

// ---------- phase 1: Bitsy's bit of fact + the switches toy ----------
function factPhase() {
  clearTimers();
  $("dots").innerHTML = "";
  const flipped = new Set();
  stage.innerHTML = `
    <div class="fact-card"><span class="tag">Bitsy's bit of fact</span><p>${level.fact}</p></div>
    <div class="switches">
      ${SWITCHES.map((s) => `
        <div class="sw-card" data-id="${s.id}">
          ${BULB}
          <button class="sw sw-${s.id}" aria-pressed="false" aria-label="${s.name}">${s.svg}</button>
          <div class="sw-name">${s.name}</div>
          <div class="bit">0</div>
        </div>`).join("")}
    </div>`;
  setActions(`<button class="big-btn" id="toPractice">Let's practice</button>`);
  say(level.fact);
  progress.update((p) => { if (!p.facts.includes(1)) p.facts.push(1); });

  stage.querySelectorAll(".sw-card").forEach((card) => {
    card.querySelector(".sw").addEventListener("click", (e) => {
      const on = !card.classList.contains("on");
      card.classList.toggle("on", on);
      e.currentTarget.setAttribute("aria-pressed", on);
      card.querySelector(".bit").textContent = on ? "1" : "0";
      sfx.flip(on);
      flipped.add(card.dataset.id);
      if (flipped.size === SWITCHES.length) {
        say("You tried them all! Every switch is either on or off. That's 1 or 0.");
        $("toPractice").classList.add("pulse");
        cheer();
      } else {
        say(on ? "On! That's a 1." : "Off! That's a 0.");
      }
    });
  });
  $("toPractice").addEventListener("click", () => { sfx.tap(); practicePhase(level.practiceRounds); });
}

// ---------- the single-light board used by practice and the quiz ----------
function board({ prompt, lit, canTap }) {
  stage.innerHTML = `
    <div class="prompt">${prompt}</div>
    <div class="group hours solo">
      <div class="cell"><span class="value">1</span>
        <button class="light big ${lit ? "on" : ""}" id="soloLight" aria-pressed="${lit}" aria-label="Light worth 1" ${canTap ? "" : "disabled"}></button>
      </div>
      <div class="digit" id="soloDigit">&nbsp;</div>
    </div>`;
  const light = $("soloLight");
  if (canTap) {
    light.addEventListener("click", () => {
      const on = !light.classList.contains("on");
      light.classList.toggle("on", on);
      light.setAttribute("aria-pressed", on);
      sfx.flip(on);
    });
  }
  return light;
}
const isLit = () => $("soloLight").classList.contains("on");

// Build a mixed list of questions: "make" a number, or "read" the light.
function makeQuestions(n) {
  const kinds = [];
  for (let i = 0; i < n; i++) kinds.push({ type: i % 2 ? "read" : "make", answer: i % 4 < 2 ? 1 : 0 });
  return shuffle(kinds);
}

// Ask one question. `hints` = practice mode (second try, then show the answer).
// Calls done(true/false) when it's over.
function ask(q, hints, done) {
  let tries = 0;
  const finish = (ok) => {
    if (ok) {
      sfx.right(); cheer(); addStar();
      $("soloDigit").textContent = q.answer;
      say(q.answer === 1 ? "Yes! The light is on, so it's 1." : "Yes! The light is off, so it's 0.");
    }
    setActions("");
    later(() => done(ok), ok ? 1600 : 2600);
  };
  const miss = (light) => {
    tries++;
    sfx.wrong();
    if (hints && tries < 2) {
      say("Not quite! Remember: lit up means 1, dark means 0. Try again!");
      light.classList.add("blink");
      later(() => light.classList.remove("blink"), 900);
      return;
    }
    if (hints) {
      // show the answer, then move on at the same level
      light.classList.toggle("on", q.answer === 1);
      $("soloDigit").textContent = q.answer;
      say(q.answer === 1 ? "Here's 1: the light is on. You'll get the next one!" : "Here's 0: the light is off. You'll get the next one!");
    } else {
      say("Hmm, not that one. Keep going!");
    }
    finish(false);
  };

  if (q.type === "make") {
    // start the light in the wrong state so there's something to do
    const light = board({ prompt: `Make the number <b>${q.answer}</b>`, lit: q.answer === 0, canTap: true });
    say(`Make the number ${q.answer}. Tap the light, then press check.`);
    setActions(`<button class="big-btn" id="check">Check</button>`);
    $("check").addEventListener("click", () => {
      (isLit() ? 1 : 0) === q.answer ? finish(true) : miss(light);
    });
  } else {
    const light = board({ prompt: "What number is this?", lit: q.answer === 1, canTap: false });
    say("What number is this light showing?");
    setActions(`<button class="answer" data-n="0">0</button><button class="answer" data-n="1">1</button>`);
    actions.querySelectorAll(".answer").forEach((b) =>
      b.addEventListener("click", () => (Number(b.dataset.n) === q.answer ? finish(true) : miss(light))));
  }
}

// ---------- phase 2: practice ----------
function practicePhase(rounds) {
  clearTimers();
  const qs = makeQuestions(rounds);
  let i = 0;
  const next = () => {
    if (i === qs.length) return quizIntro();
    setDots(qs.length, i);
    ask(qs[i++], true, next);
  };
  next();
}

// ---------- phase 3: mastery quiz ----------
function quizIntro() {
  clearTimers();
  $("dots").innerHTML = "";
  stage.innerHTML = `<div class="banner"><span class="tag">Quiz time</span><h3>${level.quiz.questions} questions</h3><p>No hints this time. You've got this!</p></div>`;
  say(`Quiz time! ${level.quiz.questions} questions, no hints. You've got this!`);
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
    ask(qs[results.length], false, next);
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
    if (!p.passed.includes(1)) p.passed.push(1);
    if (!p.jokes.includes(joke.id)) p.jokes.push(joke.id);
  });
  sfx.win(); cheer();
  const confetti = Array.from({ length: 36 }, (_, i) =>
    `<i style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 0.6).toFixed(2)}s;background:${["#f5e27a", "#557d18", "#2f55a4", "#ff9fb8", "#bdf0ff"][i % 5]}"></i>`).join("");
  stage.innerHTML = `
    <div class="confetti" aria-hidden="true">${confetti}</div>
    <div class="banner win"><span class="tag">Level 1 passed!</span><h3>You can read a bit!</h3>
      <div class="joke"><p class="q">${joke.q}</p><p class="a" id="punch" hidden>${joke.a}</p></div>
    </div>`;
  say(`You did it! Here's a joke for you. ${joke.q}`);
  setActions(`<button class="big-btn pulse" id="tellMe">Tell me!</button>`);
  $("tellMe").addEventListener("click", () => {
    $("punch").hidden = false;
    say(joke.a);
    sfx.right(); cheer();
    setActions(`
      <button class="big-btn ghost" id="openBook">Bitsy's book</button>
      <button class="big-btn" id="backClock">Back to the clock</button>`);
    $("openBook").addEventListener("click", openBook);
    $("backClock").addEventListener("click", exitGame);
    later(() => say("Level 2 is coming soon. It has two lights!"), 3500);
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
