// mathrow.js — "show my math" under a group of lights.
// An arrow drops from each lit light to its value, with + signs between,
// and the total underneath:      ↓         ↓
//                                8    +    1
//                                   = 9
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
  let first = true;
  values.forEach((v, i) => {
    const c = cells[i];
    c.classList.toggle("lit", lit[i]);
    c.classList.toggle("plus", lit[i] && !first); // a "+" sits just left of every lit number after the first
    c.querySelector(".mnum").textContent = lit[i] ? v : "";
    if (lit[i]) first = false;
  });
  const total = values.reduce((s, v, i) => s + (lit[i] ? v : 0), 0);
  el.querySelector(".mtotal").textContent = lit.some(Boolean) ? `= ${total}` : "= 0";
}
