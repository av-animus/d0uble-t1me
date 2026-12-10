// bitsy.js — Bitsy the firefly, drawn as SVG.
// Her parts carry class names (bob, wing, tail, eyes...) that style.css animates.
// Add the class "cheer" or "sleepy" to the <svg> to change her mood.

const OUT = 'stroke="#1b1d22" stroke-width="5" stroke-linejoin="round"';

export const BITSY_SVG = `
<svg class="bitsy" viewBox="0 0 270 240" role="img" aria-label="Bitsy the firefly">
  <g class="bob">
    <circle class="halo" cx="180" cy="148" r="92" fill="#fff3a0" fill-opacity="0.35"/>
    <g class="wing"><path d="M132 92 C112 40 150 18 168 34 C182 48 166 80 140 98 Z" fill="#bdf0ff" ${OUT}/></g>
    <g class="tail">
      <ellipse cx="180" cy="148" rx="54" ry="46" fill="#ffe35c" ${OUT}/>
      <path d="M214 128 C232 150 222 182 190 192 C214 176 222 152 214 128 Z" fill="#f2b33b"/>
      <ellipse cx="166" cy="126" rx="16" ry="10" fill="#fff" fill-opacity="0.85" transform="rotate(-25 166 126)"/>
    </g>
    <path d="M140 116 C150 128 150 168 140 182" stroke="#2a3f9e" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse cx="116" cy="140" rx="36" ry="32" fill="#3d5bd9" ${OUT}/>
    <path d="M90 160 C104 172 128 174 146 162 C138 176 102 180 90 160 Z" fill="#2a3f9e"/>
    <ellipse cx="98" cy="176" rx="11" ry="8" fill="#3d5bd9" ${OUT}/>
    <ellipse cx="128" cy="178" rx="11" ry="8" fill="#3d5bd9" ${OUT}/>
    <g class="wing"><path d="M112 92 C80 50 106 20 128 30 C148 40 140 78 120 100 Z" fill="#dcf7ff" ${OUT}/></g>
    <path d="M62 70 C54 46 40 36 30 34" stroke="#1b1d22" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M92 64 C96 40 108 28 120 24" stroke="#1b1d22" stroke-width="5" stroke-linecap="round" fill="none"/>
    <circle class="tip" cx="28" cy="34" r="10" fill="#ffe35c" ${OUT}/>
    <circle class="tip" cx="122" cy="22" r="10" fill="#ffe35c" ${OUT}/>
    <circle cx="78" cy="106" r="46" fill="#3d5bd9" ${OUT}/>
    <path d="M40 126 C52 152 100 160 120 130 C114 156 62 162 40 126 Z" fill="#2a3f9e"/>
    <ellipse cx="66" cy="76" rx="14" ry="8" fill="#fff" fill-opacity="0.35" transform="rotate(-30 66 76)"/>
    <ellipse cx="50" cy="124" rx="9" ry="6" fill="#ff9fb8"/>
    <ellipse cx="108" cy="124" rx="9" ry="6" fill="#ff9fb8"/>
    <g class="open">
      <g class="eyes">
        <ellipse cx="62" cy="102" rx="14" ry="18" fill="#fff" stroke="#1b1d22" stroke-width="4"/>
        <ellipse cx="96" cy="102" rx="14" ry="18" fill="#fff" stroke="#1b1d22" stroke-width="4"/>
        <ellipse cx="64" cy="105" rx="10" ry="14" fill="#1b1d22"/>
        <ellipse cx="98" cy="105" rx="10" ry="14" fill="#1b1d22"/>
        <circle cx="60" cy="98" r="5" fill="#fff"/><circle cx="94" cy="98" r="5" fill="#fff"/>
        <circle cx="68" cy="112" r="2.5" fill="#fff"/><circle cx="102" cy="112" r="2.5" fill="#fff"/>
      </g>
      <path d="M70 128 C74 138 86 138 90 128 Z" fill="#ff6f8e" stroke="#1b1d22" stroke-width="3.5" stroke-linejoin="round"/>
    </g>
    <g class="closed">
      <path d="M50 104 Q62 114 74 104 M84 104 Q96 114 108 104" stroke="#1b1d22" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="80" cy="130" rx="5" ry="4" fill="#1b1d22"/>
    </g>
  </g>
</svg>`;

// Things Bitsy says when you tap her in clock mode. Kept short: no reading
// required later, because the game version will speak them out loud.
export const CLOCK_LINES = [
  "Hi, I'm Bitsy! Tap a light to see what it's worth.",
  "Every light is worth double the one to its right!",
  "Add up the lit lights in a group to get one digit.",
  "Press the big yellow button to play!",
];
export const NIGHT_LINES = [
  "Zzz... it's sleepy time...",
  "Shh... the clock is still glowing for you. Zzz...",
];
