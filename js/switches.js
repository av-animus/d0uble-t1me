// switches.js — drawings for level 1's "try it yourself" toy.
// Each card has a bulb and a switch. The card gets the class "on" when switched on,
// and style.css moves the switch parts and lights the bulb.

export const BULB = `
<svg class="bulb" viewBox="0 0 80 100" aria-hidden="true">
  <g class="rays" stroke="#f5e27a" stroke-width="5" stroke-linecap="round">
    <path d="M40 2v10M8 18l8 7M72 18l-8 7M2 46h10M78 46h-10"/>
  </g>
  <path class="glass" d="M40 16a26 26 0 0 0-15 47c3 2 5 6 5 10h20c0-4 2-8 5-10a26 26 0 0 0-15-47z" stroke="#1b1d22" stroke-width="4"/>
  <path d="M33 60l7-12 7 12" class="filament" stroke-width="3" fill="none"/>
  <rect x="29" y="76" width="22" height="7" rx="2" fill="#8d939c" stroke="#1b1d22" stroke-width="3"/>
  <rect x="31" y="85" width="18" height="7" rx="2" fill="#8d939c" stroke="#1b1d22" stroke-width="3"/>
</svg>`;

export const SWITCHES = [
  {
    id: "wall", name: "Light switch",
    svg: `<svg viewBox="0 0 100 130" aria-hidden="true">
      <rect x="15" y="5" width="70" height="120" rx="12" fill="#ece8df" stroke="#1b1d22" stroke-width="4"/>
      <rect x="35" y="30" width="30" height="70" rx="6" fill="#d6d1c6" stroke="#1b1d22" stroke-width="3"/>
      <rect class="nub-up" x="38" y="33" width="24" height="34" rx="5" fill="#fff" stroke="#1b1d22" stroke-width="3"/>
      <rect class="nub-down" x="38" y="63" width="24" height="34" rx="5" fill="#fff" stroke="#1b1d22" stroke-width="3"/>
    </svg>`,
  },
  {
    id: "button", name: "Push button",
    svg: `<svg viewBox="0 0 130 130" aria-hidden="true">
      <circle cx="65" cy="70" r="50" fill="#3a3f47" stroke="#1b1d22" stroke-width="4"/>
      <circle class="ring" cx="65" cy="70" r="38" fill="none" stroke="#5cd65c" stroke-width="6"/>
      <circle class="cap-up" cx="65" cy="62" r="30" fill="#e8453c" stroke="#1b1d22" stroke-width="4"/>
      <circle class="cap-down" cx="65" cy="70" r="27" fill="#b8322b" stroke="#1b1d22" stroke-width="4"/>
    </svg>`,
  },
  {
    id: "flashlight", name: "Flashlight",
    svg: `<svg viewBox="0 0 170 100" aria-hidden="true">
      <path class="beam" d="M130 30 L170 5 L170 95 L130 70 Z" fill="#fff3a0" opacity=".8"/>
      <rect x="10" y="32" width="100" height="36" rx="10" fill="#2f55a4" stroke="#1b1d22" stroke-width="4"/>
      <path d="M108 26h22v48h-22z" fill="#6b84c7" stroke="#1b1d22" stroke-width="4" stroke-linejoin="round"/>
      <rect x="30" y="20" width="56" height="12" rx="6" fill="#1b1d22"/>
      <rect class="slider" x="32" y="14" width="22" height="20" rx="5" fill="#f5e27a" stroke="#1b1d22" stroke-width="3"/>
    </svg>`,
  },
  {
    id: "lever", name: "Lever",
    svg: `<svg viewBox="0 0 130 130" aria-hidden="true">
      <g class="arm"><rect x="61" y="22" width="8" height="70" rx="4" fill="#8d939c" stroke="#1b1d22" stroke-width="3"/>
      <circle cx="65" cy="22" r="14" fill="#e8453c" stroke="#1b1d22" stroke-width="4"/></g>
      <rect x="20" y="88" width="90" height="34" rx="8" fill="#3a3f47" stroke="#1b1d22" stroke-width="4"/>
      <text x="34" y="112" font-family="Silkscreen, monospace" font-size="14" fill="#c9ccc4">OFF</text>
      <text x="80" y="112" font-family="Silkscreen, monospace" font-size="14" fill="#c9ccc4">ON</text>
    </svg>`,
  },
];
