// levels.js — the content for each level. Level 1 for now; more levels get added here.
export const LEVELS = {
  1: {
    title: "Level 1: One light",
    values: [1],                 // the lights in play
    range: [0, 1],               // numbers the level asks about
    fact: "Computers are made of billions of tiny switches that are only on or off, like a light switch. On is 1 and off is 0. One switch is called a bit, just like me!",
    toy: "switches",
    practiceRounds: 4,
    quiz: { questions: 3, toPass: 3 },
    joke: 17,
  },
};
