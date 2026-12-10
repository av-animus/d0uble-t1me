// time.js — the binary logic, kept separate from the screen code.
// Nothing here touches the page, so it's easy to test and to reuse in the game.

// Each clock digit gets its own group of lights. The numbers are what each
// light is worth, biggest on the left, the way binary is written (9 = 1001).
export const GROUPS = {
  ht: [1],          // hour tens: 12-hour time only needs 0 or 1
  ho: [8, 4, 2, 1], // hour ones: 0 to 9
  mt: [4, 2, 1],    // minute tens: 0 to 5
  mo: [8, 4, 2, 1], // minute ones: 0 to 9
};

// Turn a Date into 12-hour clock pieces.
// 00:15 becomes 12:15 AM, 13:05 becomes 1:05 PM.
export function clockParts(date) {
  const h24 = date.getHours();
  const minutes = date.getMinutes();
  const hours = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    hours,
    minutes,
    isPM: h24 >= 12,
    // the four digits, left to right
    digits: {
      ht: Math.floor(hours / 10),
      ho: hours % 10,
      mt: Math.floor(minutes / 10),
      mo: minutes % 10,
    },
  };
}

// Which lights are on for a number? Walk the values from biggest to smallest:
// if the value fits in what's left, turn that light on and subtract it.
// lightsFor(9, [8, 4, 2, 1]) -> [true, false, false, true]
export function lightsFor(n, values) {
  let left = n;
  return values.map((v) => {
    const on = left >= v;
    if (on) left -= v;
    return on;
  });
}

// The "show my math" sentence for a group: "8 + 1 = 9", "4", or "0".
export function mathFor(n, values) {
  const used = values.filter((v, i) => lightsFor(n, values)[i]);
  if (used.length === 0) return "0";
  if (used.length === 1) return String(used[0]);
  return `${used.join(" + ")} = ${n}`;
}

// Is it night? Bitsy sleeps from 8 PM to 7 AM.
export function isNight(date) {
  const h = date.getHours();
  return h >= 20 || h < 7;
}
