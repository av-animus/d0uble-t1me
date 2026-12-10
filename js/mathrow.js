// mathrow.js — "show my math" under a group of lights.
// Every light gets an arrow and a number: its value when on, a gray 0 when off.
// So 9 reads           ↓   ↓   ↓   ↓
//                      8 + 0 + 0 + 1
//                           = 9
// which shows that an "off" light still counts, as zero.
// The row uses the same column widths as the lights above, so arrows line up.

const ARROW = `<svg viewBox="0 0 20 36" aria-hidden="true"><path d="M10 2v28M3 23l7 9 7-9"/></svg>`;

export function makeMathRow(values) {
  const el = document.createElement("div");
  el.className = "mathrow";
  el.innerHTML = `
    <div class="mcells">${values.map(() => `<div class="mcell"><span class="marrow">${ARROW}</span><span class="mnum"></span></div>`).join("")}</div>
    <div class="mtotal"></div>`;
  return el;
}

// lit: one true/false per light, same order as values
export function updateMathRow(el, values, lit) {
  const cells = el.querySelectorAll(".mcell");
  values.forEach((v, i) => {
    const c = cells[i];
    c.classList.toggle("lit", lit[i]);
    c.classList.toggle("plus", i > 0); // a "+" sits just left of every number after the first
    c.querySelector(".mnum").textContent = lit[i] ? v : 0;
  });
  const total = values.reduce((s, v, i) => s + (lit[i] ? v : 0), 0);
  el.querySelector(".mtotal").textContent = `= ${total}`;
}
