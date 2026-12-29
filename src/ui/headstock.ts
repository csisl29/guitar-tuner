import type { InstrumentId } from "../instruments";
import {
  BARITONE_UKULELE_STRINGS,
  GUITALELE_STRINGS,
  STANDARD_STRINGS,
  UKULELE_STRINGS,
  type TunerString,
} from "../pitch/notes";

export interface HeadstockString {
  index: number;
  side: "left" | "right";
  slot: "top" | "middle" | "bottom";
  thickness: number;
}

/** Player-facing 3+3 headstock layout. Index matches STANDARD_STRINGS. */
export const HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 3.4 },
  { index: 1, side: "left", slot: "middle", thickness: 2.8 },
  { index: 2, side: "left", slot: "top", thickness: 2.3 },
  { index: 3, side: "right", slot: "top", thickness: 1.8 },
  { index: 4, side: "right", slot: "middle", thickness: 1.4 },
  { index: 5, side: "right", slot: "bottom", thickness: 1.1 },
];

/** Player-facing 2+2 ukulele layout. Index matches UKULELE_STRINGS. */
export const UKULELE_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 2.6 },
  { index: 1, side: "left", slot: "top", thickness: 2.2 },
  { index: 2, side: "right", slot: "top", thickness: 1.8 },
  { index: 3, side: "right", slot: "bottom", thickness: 1.4 },
];

/** Player-facing 2+2 baritone ukulele layout. Index matches BARITONE_UKULELE_STRINGS. */
export const BARITONE_UKULELE_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 2.6 },
  { index: 1, side: "left", slot: "top", thickness: 2.2 },
  { index: 2, side: "right", slot: "top", thickness: 1.8 },
  { index: 3, side: "right", slot: "bottom", thickness: 1.4 },
];

/** Visual-only guitar headstock styles. Tuning is identical for both. */
export type GuitarHeadstockStyle = "acoustic" | "electric";

export const GUITAR_HEADSTOCK_STORAGE_KEY = "adfreetuner-guitar-headstock";

export type HeadstockTurn = "idle" | "flat" | "sharp" | "in-tune";

interface Peg {
  index: number;
  side: "left" | "right";
  /** Centre of the tuning button. */
  bx: number;
  by: number;
  /** Centre of the tuning post on the headstock face. */
  px: number;
  py: number;
  /** Where the string crosses the nut. */
  nx: number;
  thickness: number;
  wound: boolean;
  button: "paddle" | "oval" | "chrome";
  /** Nylon/fluorocarbon strings, as on ukuleles. */
  nylon?: boolean;
}

const NUT_Y = 200;
const BOTTOM_Y = 292;

function r(n: number): string {
  return (Math.round(n * 10) / 10).toString();
}

export function readGuitarHeadstockStyle(): GuitarHeadstockStyle {
  try {
    return localStorage.getItem(GUITAR_HEADSTOCK_STORAGE_KEY) === "electric" ? "electric" : "acoustic";
  } catch {
    return "acoustic";
  }
}

function saveGuitarHeadstockStyle(style: GuitarHeadstockStyle): void {
  try {
    localStorage.setItem(GUITAR_HEADSTOCK_STORAGE_KEY, style);
  } catch {
    // Storage can be blocked (private mode); the choice just won't be remembered.
  }
}

export function renderHeadstock(
  container: HTMLElement,
  instrument: InstrumentId = "acoustic-guitar",
  style: GuitarHeadstockStyle = "acoustic",
): void {
  if (instrument === "baritone-ukulele") {
    container.innerHTML = baritoneUkuleleMarkup();
    return;
  }
  if (instrument === "ukulele") {
    container.innerHTML = ukuleleMarkup();
    return;
  }
  if (instrument === "guitalele") {
    container.innerHTML = guitaleleMarkup();
    return;
  }
  container.innerHTML = style === "electric" ? electricGuitarMarkup() : guitarMarkup();
  container.dataset.headstockStyle = style;
}

/**
 * Wires the small Acoustic / Electric picture switch on the guitar page.
 * Visual only: it never touches the selected string's tuning.
 */
export function setupGuitarHeadstockSwitch(
  container: HTMLElement,
  switcher: HTMLElement | null,
  onChange: () => void,
): void {
  if (!switcher) {
    return;
  }
  const buttons = [...switcher.querySelectorAll<HTMLButtonElement>("[data-headstock]")];
  const apply = (style: GuitarHeadstockStyle) => {
    renderHeadstock(container, "acoustic-guitar", style);
    for (const button of buttons) {
      button.setAttribute("aria-pressed", button.dataset.headstock === style ? "true" : "false");
    }
    switcher.dataset.style = style;
  };
  apply(readGuitarHeadstockStyle());
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const style: GuitarHeadstockStyle = button.dataset.headstock === "electric" ? "electric" : "acoustic";
      if (container.dataset.headstockStyle === style) {
        return;
      }
      saveGuitarHeadstockStyle(style);
      apply(style);
      onChange();
    });
  }
}

export function updateHeadstock(
  container: HTMLElement,
  selectedIndex: number | null,
  tuned: ReadonlySet<number>,
  inTune: boolean,
  turn: HeadstockTurn = "idle",
  hearing = false,
): void {
  const svg = container.querySelector("svg");
  if (!svg) {
    return;
  }
  svg.classList.toggle("has-selection", selectedIndex !== null);
  const groups = [...svg.querySelectorAll<SVGGElement>(".hs-string")];
  groups.sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
  for (const group of groups) {
    if (selectedIndex !== null && Number(group.dataset.index) === selectedIndex) {
      svg.appendChild(group);
    }
  }
  for (const group of groups) {
    const index = Number(group.dataset.index);
    const on = selectedIndex === index;
    group.classList.toggle("is-active", on);
    group.classList.toggle("is-dim", selectedIndex !== null && !on);
    group.classList.toggle("is-done", tuned.has(index));
    group.classList.toggle("is-in-tune", inTune && on);
    group.classList.toggle("is-flat", on && !inTune && turn === "flat");
    group.classList.toggle("is-sharp", on && !inTune && turn === "sharp");
    group.classList.toggle("is-hearing", on && hearing);
    group.setAttribute("aria-pressed", on ? "true" : "false");
  }
}


/* ---------- Shared definitions ---------- */

function defs(): string {
  return [
    "<defs>",
    '<linearGradient id="hsFace" x1="0" y1="0" x2="0.35" y2="1">',
    '<stop offset="0%" stop-color="#2b3340"/>',
    '<stop offset="55%" stop-color="#1d232d"/>',
    '<stop offset="100%" stop-color="#141922"/>',
    "</linearGradient>",
    '<linearGradient id="hsRim" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.42"/>',
    '<stop offset="35%" stop-color="#ffffff" stop-opacity="0.12"/>',
    '<stop offset="100%" stop-color="#ffffff" stop-opacity="0.05"/>',
    "</linearGradient>",
    '<linearGradient id="hsSheen" x1="0" y1="0" x2="1" y2="0.6">',
    '<stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>',
    '<stop offset="30%" stop-color="#ffffff" stop-opacity="0.015"/>',
    '<stop offset="42%" stop-color="#ffffff" stop-opacity="0.07"/>',
    '<stop offset="54%" stop-color="#ffffff" stop-opacity="0.015"/>',
    '<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>',
    "</linearGradient>",
    '<linearGradient id="hsNeck" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0%" stop-color="#0b0e13"/>',
    '<stop offset="50%" stop-color="#141922"/>',
    '<stop offset="100%" stop-color="#0b0e13"/>',
    "</linearGradient>",
    '<linearGradient id="hsNutFill" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0%" stop-color="#f3eee3"/>',
    '<stop offset="100%" stop-color="#bdb5a4"/>',
    "</linearGradient>",
    '<linearGradient id="hsMetal" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0%" stop-color="#4a5361"/>',
    '<stop offset="45%" stop-color="#2b323c"/>',
    '<stop offset="100%" stop-color="#1a1f27"/>',
    "</linearGradient>",
    '<linearGradient id="hsPostFill" x1="0" y1="0" x2="1" y2="1">',
    '<stop offset="0%" stop-color="#aab3bf"/>',
    '<stop offset="100%" stop-color="#5d6672"/>',
    "</linearGradient>",
    '<radialGradient id="hsGlow" cx="0.5" cy="0.5" r="0.5">',
    '<stop offset="0%" stop-color="#e4b15a" stop-opacity="0.55"/>',
    '<stop offset="100%" stop-color="#e4b15a" stop-opacity="0"/>',
    "</radialGradient>",
    '<radialGradient id="hsGlowGreen" cx="0.5" cy="0.5" r="0.5">',
    '<stop offset="0%" stop-color="#3ee08a" stop-opacity="0.5"/>',
    '<stop offset="100%" stop-color="#3ee08a" stop-opacity="0"/>',
    "</radialGradient>",
    '<filter id="hsShadow" x="-30%" y="-10%" width="160%" height="120%">',
    '<feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#000" flood-opacity="0.55"/>',
    "</filter>",
    "</defs>",
  ].join("");
}

/* ---------- Bodies ---------- */

interface Body {
  outline: string;
  clipId: string;
  board: { x: number; w: number };
  detail?: string;
}

function bodyMarkup(body: Body): string {
  const { x, w } = body.board;
  return [
    '<g filter="url(#hsShadow)">',
    '<path class="hs-body" d="' + body.outline + '" fill="url(#hsFace)"/>',
    '<rect class="hs-board" x="' + x + '" y="' + (NUT_Y + 3) + '" width="' + w + '" height="' + (BOTTOM_Y - NUT_Y) + '" fill="url(#hsNeck)"/>',
    "</g>",
    '<clipPath id="' + body.clipId + '"><path d="' + body.outline + '"/></clipPath>',
    '<g clip-path="url(#' + body.clipId + ')" pointer-events="none">',
    '<path d="' + body.outline + '" fill="url(#hsSheen)"/>',
    body.detail ?? "",
    "</g>",
    '<path class="hs-rim" d="' + body.outline + '" fill="none"/>',
    '<line class="hs-neck-edge" x1="' + (x + 0.5) + '" y1="' + (NUT_Y + 4) + '" x2="' + (x + 0.5) + '" y2="' + BOTTOM_Y + '"/>',
    '<line class="hs-neck-edge" x1="' + (x + w - 0.5) + '" y1="' + (NUT_Y + 4) + '" x2="' + (x + w - 0.5) + '" y2="' + BOTTOM_Y + '"/>',
    fret(x, w, 232),
    fret(x, w, 264),
    '<rect class="hs-nut" x="' + (x - 2) + '" y="' + (NUT_Y - 2) + '" width="' + (w + 4) + '" height="5.5" rx="2"/>',
  ].join("");
}

function fret(x: number, w: number, y: number): string {
  return '<line class="hs-fret" x1="' + (x + 1) + '" y1="' + y + '" x2="' + (x + w - 1) + '" y2="' + y + '"/>';
}

/* ---------- Strings and tuners ---------- */

function stringMarkup(strings: readonly TunerString[], peg: Peg): string {
  const { px, py, nx, thickness, index } = peg;
  // String leaves the post, angles to its nut slot, then runs down the fretboard.
  const d = "M" + r(px) + " " + r(py) + " L" + r(nx) + " " + NUT_Y + " V" + BOTTOM_Y;
  const w = Math.max(0.8, thickness * 0.62);
  return [
    '<g class="hs-string" data-index="' + index + '" data-side="' + peg.side + '" role="button" tabindex="0" aria-label="' + strings[index]!.casual + '">',
    '<path class="hs-hit" d="' + d + '"/>',
    '<circle class="hs-halo" cx="' + r(peg.bx) + '" cy="' + r(peg.by) + '" r="17"/>',
    '<circle class="hs-halo hs-halo-green" cx="' + r(peg.bx) + '" cy="' + r(peg.by) + '" r="14"/>',
    '<g class="hs-vibrate">',
    '<path class="hs-glow-line" d="' + d + '" stroke-width="' + r(w + 5) + '"/>',
    '<path class="hs-line" d="' + d + '" stroke-width="' + r(w) + '"/>',
    "</g>",
    tunerMarkup(peg),
    '<circle class="hs-done-dot" cx="' + r(peg.bx) + '" cy="' + r(peg.by) + '" r="2.6"/>',
    '<path class="hs-check" d="M' + r(peg.bx - 3.2) + " " + r(peg.by) + " l2.3 2.4 l4.2 -4.8" + '"/>',
    "</g>",
  ].join("");
}

function tunerMarkup(peg: Peg): string {
  const { bx, by, px, py, side, button } = peg;
  const dir = side === "left" ? -1 : 1;
  // Minimal post: a small ring with a centre dot where the string winds on.
  const post =
    '<circle class="hs-post-ring" cx="' + r(px) + '" cy="' + r(py) + '" r="4.4"/>' +
    '<circle class="hs-post-dot" cx="' + r(px) + '" cy="' + r(py) + '" r="1.5"/>';

  let knob = "";
  if (button === "chrome") {
    // Electric: slim rounded key seen from the side.
    knob =
      '<line class="hs-shaft" x1="' + r(px) + '" y1="' + r(by) + '" x2="' + r(bx) + '" y2="' + r(by) + '"/>' +
      '<rect class="hs-key" x="' + r(bx - 4.6) + '" y="' + r(by - 11) + '" width="9.2" height="22" rx="4.6"/>' +
      '<line class="hs-key-line" x1="' + r(bx) + '" y1="' + r(by - 6) + '" x2="' + r(bx) + '" y2="' + r(by + 6) + '"/>';
  } else if (button === "oval") {
    // Ukulele: small rounded button.
    knob =
      '<line class="hs-shaft" x1="' + r(px) + '" y1="' + r(by) + '" x2="' + r(bx) + '" y2="' + r(by) + '"/>' +
      '<rect class="hs-key" x="' + r(bx - 9.5) + '" y="' + r(by - 6) + '" width="19" height="12" rx="6"/>';
  } else {
    // Acoustic: clean paddle key.
    const inner = bx + dir * 5;
    const outer = bx - dir * 10;
    knob =
      '<line class="hs-shaft" x1="' + r(px) + '" y1="' + r(by) + '" x2="' + r(bx) + '" y2="' + r(by) + '"/>' +
      '<path class="hs-key" d="M' + r(inner) + " " + r(by - 3.6) +
      " L" + r(bx - dir * 4) + " " + r(by - 5.4) +
      " Q" + r(outer) + " " + r(by - 6.2) + " " + r(outer) + " " + r(by) +
      " Q" + r(outer) + " " + r(by + 6.2) + " " + r(bx - dir * 4) + " " + r(by + 5.4) +
      " L" + r(inner) + " " + r(by + 3.6) + ' Z"/>';
  }
  return [
    '<g class="hs-tuner" pointer-events="none">',
    post,
    '<g class="hs-knob">' + knob + "</g>",
    '<g class="hs-turn-hint" aria-hidden="true">',
    '<path class="hs-turn-arrow" d="' + turnArrow(bx, by, button) + '"/>',
    '<path class="hs-turn-head" d="' + turnHead(bx, by, button) + '"/>',
    "</g>",
    "</g>",
  ].join("");
}

function turnArrow(bx: number, by: number, button: Peg["button"]): string {
  const rad = button === "chrome" ? 15 : 14;
  // Thin curved arrow above the button; CSS mirrors it for loosen.
  return "M" + r(bx - rad * 0.7) + " " + r(by - rad * 0.62) + " A" + rad + " " + r(rad * 0.78) + " 0 0 1 " + r(bx + rad * 0.55) + " " + r(by - rad * 0.8);
}

function turnHead(bx: number, by: number, button: Peg["button"]): string {
  const rad = button === "chrome" ? 15 : 14;
  const tx = bx + rad * 0.55;
  const ty = by - rad * 0.8;
  return "M" + r(tx + 3) + " " + r(ty + 1) + " L" + r(tx - 1.4) + " " + r(ty - 2.4) + " L" + r(tx - 0.2) + " " + r(ty + 3.2) + " Z";
}

/* ---------- Instruments ---------- */

function svgOpen(label: string, kind: string): string {
  return '<svg class="headstock-svg hs-' + kind + '" viewBox="0 0 220 292" role="img" aria-label="' + label + '">';
}

function nutSlots(left: number, right: number, count: number): number[] {
  const span = right - left;
  return Array.from({ length: count }, (_, i) => left + (span * (i + 0.5)) / count);
}

function guitarMarkup(): string {
  const outline =
    "M66 28 C66 14 76 7 90 7 L130 7 C144 7 154 14 154 28 L154 156 C154 174 150 187 145 196 L75 196 C70 187 66 174 66 156 Z";
  const slots = nutSlots(76, 144, 6);
  const ys = { top: 62, middle: 112, bottom: 162 };
  const pegs: Peg[] = HEADSTOCK_STRINGS.map((s) => ({
    index: s.index,
    side: s.side,
    bx: s.side === "left" ? 32 : 188,
    by: ys[s.slot],
    px: s.side === "left" ? 76 : 144,
    py: ys[s.slot],
    nx: slots[s.index]!,
    thickness: s.thickness,
    wound: s.index <= 2,
    button: "paddle",
  }));
  return [
    svgOpen("Guitar headstock facing the player, acoustic style", "acoustic"),
    defs(),
    bodyMarkup({ outline, clipId: "hsClipA", board: { x: 74, w: 72 } }),
    pegs.map((p) => stringMarkup(STANDARD_STRINGS, p)).join(""),
    "</svg>",
  ].join("");
}

function electricGuitarMarkup(): string {
  // Original six-in-line headstock: all six tuners on the low-string (left) side, smooth rounded crown.
  const outline =
    "M70 196 C63 182 59 164 57 144 C54 112 52 84 54 58 C56 36 64 18 82 10 C96 4 118 3 136 8 C152 13 164 26 166 44 C168 70 166 104 163 136 C160 162 155 184 148 196 Z";
  const slots = nutSlots(76, 144, 6);
  // Post nearest the nut takes string 6; the farthest post takes string 1, so the strings fan out without crossing.
  const pegs: Peg[] = STANDARD_STRINGS.map((_, index) => {
    const t = index / 5;
    const py = 170 - t * 132;
    return {
      index,
      side: "left" as const,
      bx: 27 - t * 3,
      by: py,
      px: 66 - t * 4,
      py,
      nx: slots[index]!,
      thickness: HEADSTOCK_STRINGS[index]!.thickness,
      wound: index <= 2,
      button: "chrome" as const,
    };
  });
  return [
    svgOpen("Guitar headstock facing the player, electric six-in-line style", "electric"),
    defs(),
    bodyMarkup({ outline, clipId: "hsClipE", board: { x: 74, w: 72 } }),
    pegs.map((p) => stringMarkup(STANDARD_STRINGS, p)).join(""),
    stringGuide(128, pegs[3]!, pegs[4]!),
    stringGuide(94, pegs[4]!, pegs[5]!),
    "</svg>",
  ].join("");
}

/** Where a string is at a given height between its post and the nut. */
function stringXAt(peg: Peg, y: number): number {
  const t = (y - peg.py) / (NUT_Y - peg.py);
  return peg.px + (peg.nx - peg.px) * t;
}

/** Minimal string guide: a slim bar with a centre pin, holding two strings down. */
function stringGuide(cy: number, a: Peg, b: Peg): string {
  const x1 = stringXAt(a, cy);
  const x2 = stringXAt(b, cy);
  const left = Math.min(x1, x2) - 4.5;
  const right = Math.max(x1, x2) + 4.5;
  const mid = (left + right) / 2;
  return (
    '<g class="hs-tree" pointer-events="none">' +
    '<rect class="hs-guide" x="' + r(left) + '" y="' + r(cy - 3) + '" width="' + r(right - left) + '" height="6" rx="3"/>' +
    '<circle class="hs-guide-pin" cx="' + r(mid) + '" cy="' + r(cy) + '" r="1.4"/>' +
    "</g>"
  );
}

function guitaleleMarkup(): string {
  const outline =
    "M62 22 C62 10 72 5 86 5 L134 5 C148 5 158 10 158 22 L158 160 C158 178 153 190 146 196 L74 196 C67 190 62 178 62 160 Z";
  const slots = nutSlots(76, 144, 6);
  const ys = { top: 62, middle: 112, bottom: 162 };
  const pegs: Peg[] = HEADSTOCK_STRINGS.map((s) => ({
    index: s.index,
    side: s.side,
    bx: s.side === "left" ? 31 : 189,
    by: ys[s.slot],
    px: s.side === "left" ? 71 : 149,
    py: ys[s.slot],
    nx: slots[s.index]!,
    thickness: s.thickness,
    wound: s.index <= 1,
    button: "paddle",
  }));
  const slot = (x: number) =>
    '<rect class="hs-slot" x="' + x + '" y="28" width="15" height="146" rx="7.5"/>';
  return [
    svgOpen("Guitalele headstock facing the player", "guitalele"),
    defs(),
    bodyMarkup({ outline, clipId: "hsClipG", board: { x: 74, w: 72 } }),
    slot(80),
    slot(125),
    pegs.map((p) => stringMarkup(GUITALELE_STRINGS, p)).join(""),
    "</svg>",
  ].join("");
}

function ukuleleLikeMarkup(
  strings: readonly TunerString[],
  label: string,
  kind: string,
): string {
  const outline =
    kind === "ukulele"
      ? "M74 34 C74 18 80 9 92 7 C100 5.6 105 1.5 110 1.5 C115 1.5 120 5.6 128 7 C140 9 146 18 146 34 L146 160 C146 176 142 188 137 196 L83 196 C78 188 74 176 74 160 Z"
      : "M68 20 L68 12 Q68 6 74 6 L146 6 Q152 6 152 12 L152 20 L152 158 C152 176 146 188 138 196 L82 196 C74 188 68 176 68 158 Z";
  const slots = nutSlots(82, 138, 4);
  const ys = { top: 64, bottom: 156 };
  const pegs: Peg[] = UKULELE_HEADSTOCK_STRINGS.map((s) => ({
    index: s.index,
    side: s.side,
    bx: s.side === "left" ? 38 : 182,
    by: s.slot === "top" ? ys.top : ys.bottom,
    px: s.side === "left" ? 82 : 138,
    py: s.slot === "top" ? ys.top : ys.bottom,
    nx: slots[s.index]!,
    thickness: s.thickness,
    wound: false,
    button: "oval",
  }));
  return [
    svgOpen(label, kind),
    defs(),
    bodyMarkup({ outline, clipId: "hsClip-" + kind, board: { x: 80, w: 60 } }),
    pegs.map((p) => stringMarkup(strings, p)).join(""),
    "</svg>",
  ].join("");
}

function ukuleleMarkup(): string {
  return ukuleleLikeMarkup(UKULELE_STRINGS, "Ukulele headstock facing the player", "ukulele");
}

function baritoneUkuleleMarkup(): string {
  return ukuleleLikeMarkup(
    BARITONE_UKULELE_STRINGS,
    "Baritone ukulele headstock facing the player",
    "baritone",
  );
}
