// progress.js — what the player has done, saved on the tablet (localStorage).
// Nothing leaves the device: no accounts, no internet.
const KEY = "dt-progress";
const fresh = () => ({ passed: [], stars: 0, jokes: [], facts: [] });

export function load() {
  try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
  catch { return fresh(); }
}
export function save(p) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {}
}
export function update(fn) {
  const p = load();
  fn(p);
  save(p);
  return p;
}
