// levels.js — the content for each level. Add new levels here.
// values: the lights in play, biggest on the left. range: numbers the level asks about.
export const LEVELS = {
  1: {
    n: 1,
    title: "Level 1: One light",
    values: [1],
    range: [0, 1],
    fact: "Computers are made of billions of tiny switches that are only on or off, like a light switch. On is 1 and off is 0. One switch is called a bit, just like me!",
    toy: "switches",
    practiceRounds: 4,
    quiz: { questions: 3, toPass: 3 },   // level 1 only has two numbers, so a short quiz
    joke: 17,
    winLine: "You can read a bit!",
  },
  2: {
    n: 2,
    title: "Level 2: Two lights",
    values: [2, 1],
    range: [0, 3],
    fact: "Every light you add doubles how high you can count. One light makes 2 patterns. Two lights make 4 patterns, so you can count from 0 to 3!",
    toy: "patterns",
    practiceRounds: 6,
    quiz: { questions: 5, toPass: 4 },
    joke: 2,
    winLine: "You can count to 3 in binary!",
  },
};
