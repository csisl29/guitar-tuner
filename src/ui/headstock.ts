import type { InstrumentId } from "../instruments";
import {
  BASS_STRINGS,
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

export interface InlineHeadstockString {
  index: number;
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

/** Player-facing 6-in-line electric layout, tip to nut: thin e down to thick E. */
export const ELECTRIC_HEADSTOCK_STRINGS: readonly InlineHeadstockString[] = [
  { index: 0, thickness: 3.2 },
  { index: 1, thickness: 2.7 },
  { index: 2, thickness: 2.2 },
  { index: 3, thickness: 1.8 },
  { index: 4, thickness: 1.4 },
  { index: 5, thickness: 1.1 },
];

/** Player-facing 4-in-line bass layout, tip to nut: G down to E. */
export const BASS_HEADSTOCK_STRINGS: readonly InlineHeadstockString[] = [
  { index: 0, thickness: 3.8 },
  { index: 1, thickness: 3.2 },
  { index: 2, thickness: 2.6 },
  { index: 3, thickness: 2.1 },
];

export function renderHeadstock(container: HTMLElement, instrument: InstrumentId = "acoustic-guitar"): void {
  if (instrument === "ukulele") {
    container.innerHTML = ukuleleMarkup();
    return;
  }
  if (instrument === "electric-guitar") {
    container.innerHTML = electricMarkup();
    return;
  }
  if (instrument === "classical-guitar") {
    container.innerHTML = classicalMarkup();
    return;
  }
  if (instrument === "bass-guitar") {
    container.innerHTML = bassMarkup();
    return;
  }
  container.innerHTML = guitarMarkup();
}

export function updateHeadstock(
  container: HTMLElement,
  selectedIndex: number | null,
  tuned: ReadonlySet<number>,
  inTune: boolean,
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
    group.setAttribute("aria-pressed", on ? "true" : "false");
  }
}

function guitarMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="Guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M62 18c0-10 10-16 22-16h52c12 0 22 6 22 16v168c0 8-6 14-14 14H76c-8 0-14-6-14-14V18z"/>
      <rect class="headstock-board" x="70" y="198" width="80" height="94" rx="4"/>
      <rect class="headstock-nut" x="68" y="194" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="228" x2="148" y2="228"/>
      <line class="headstock-fret" x1="72" y1="258" x2="148" y2="258"/>
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 0, "M44 176 H76 L80 198 V292", 44, 176, 76)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 1, "M44 122 H76 L92 198 V292", 44, 122, 76)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 2, "M44 68 H76 L104 198 V292", 44, 68, 76)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 3, "M176 68 H144 L116 198 V292", 176, 68, 144)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 4, "M176 122 H144 L128 198 V292", 176, 122, 144)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 5, "M176 176 H144 L140 198 V292", 176, 176, 144)}
    </svg>
  `;
}

function classicalMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="Classical guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M58 16c0-10 10-14 22-14h60c12 0 22 4 22 14v172c0 8-6 14-14 14H72c-8 0-14-6-14-14V16z"/>
      <rect class="headstock-slot" x="78" y="28" width="18" height="148" rx="8"/>
      <rect class="headstock-slot" x="124" y="28" width="18" height="148" rx="8"/>
      <rect class="headstock-board" x="70" y="198" width="80" height="94" rx="4"/>
      <rect class="headstock-nut" x="68" y="194" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="228" x2="148" y2="228"/>
      <line class="headstock-fret" x1="72" y1="258" x2="148" y2="258"/>
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 0, "M40 176 H70 L80 198 V292", 40, 176, 70)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 1, "M40 122 H70 L92 198 V292", 40, 122, 70)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 2, "M40 68 H70 L104 198 V292", 40, 68, 70)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 3, "M180 68 H150 L116 198 V292", 180, 68, 150)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 4, "M180 122 H150 L128 198 V292", 180, 122, 150)}
      ${pairedString(STANDARD_STRINGS, HEADSTOCK_STRINGS, 5, "M180 176 H150 L140 198 V292", 180, 176, 150)}
    </svg>
  `;
}

function ukuleleMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="Ukulele headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M70 22c0-10 10-16 22-16h36c12 0 22 6 22 16v164c0 8-6 14-14 14H84c-8 0-14-6-14-14V22z"/>
      <rect class="headstock-board" x="78" y="198" width="64" height="94" rx="4"/>
      <rect class="headstock-nut" x="76" y="194" width="68" height="8" rx="2"/>
      <line class="headstock-fret" x1="80" y1="228" x2="140" y2="228"/>
      <line class="headstock-fret" x1="80" y1="258" x2="140" y2="258"/>
      ${pairedString(UKULELE_STRINGS, UKULELE_HEADSTOCK_STRINGS, 0, "M48 158 H78 L86 198 V292", 48, 158, 78)}
      ${pairedString(UKULELE_STRINGS, UKULELE_HEADSTOCK_STRINGS, 1, "M48 62 H78 L98 198 V292", 48, 62, 78)}
      ${pairedString(UKULELE_STRINGS, UKULELE_HEADSTOCK_STRINGS, 2, "M172 62 H142 L122 198 V292", 172, 62, 142)}
      ${pairedString(UKULELE_STRINGS, UKULELE_HEADSTOCK_STRINGS, 3, "M172 158 H142 L134 198 V292", 172, 158, 142)}
    </svg>
  `;
}

function electricMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 340" role="img" aria-label="Electric guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M86 18c0-8 8-14 20-14h28c14 0 24 8 24 20v196c0 8-6 14-14 14H86c-8 0-14-6-14-14V32c0-8 6-14 14-14z"/>
      <rect class="headstock-board" x="78" y="246" width="64" height="94" rx="4"/>
      <rect class="headstock-nut" x="76" y="242" width="68" height="8" rx="2"/>
      <line class="headstock-fret" x1="80" y1="276" x2="140" y2="276"/>
      <line class="headstock-fret" x1="80" y1="306" x2="140" y2="306"/>
      ${inlineString(STANDARD_STRINGS, ELECTRIC_HEADSTOCK_STRINGS, 5, 32, 136, 246)}
      ${inlineString(STANDARD_STRINGS, ELECTRIC_HEADSTOCK_STRINGS, 4, 74, 131, 246)}
      ${inlineString(STANDARD_STRINGS, ELECTRIC_HEADSTOCK_STRINGS, 3, 116, 126, 246)}
      ${inlineString(STANDARD_STRINGS, ELECTRIC_HEADSTOCK_STRINGS, 2, 158, 121, 246)}
      ${inlineString(STANDARD_STRINGS, ELECTRIC_HEADSTOCK_STRINGS, 1, 200, 116, 246)}
      ${inlineString(STANDARD_STRINGS, ELECTRIC_HEADSTOCK_STRINGS, 0, 242, 111, 246)}
    </svg>
  `;
}

function bassMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 320" role="img" aria-label="Bass guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M84 16c0-8 8-12 20-12h30c14 0 24 8 24 20v180c0 8-6 14-14 14H84c-8 0-14-6-14-14V28c0-7 6-12 14-12z"/>
      <rect class="headstock-board" x="74" y="226" width="72" height="94" rx="4"/>
      <rect class="headstock-nut" x="72" y="222" width="76" height="8" rx="2"/>
      <line class="headstock-fret" x1="76" y1="256" x2="144" y2="256"/>
      <line class="headstock-fret" x1="76" y1="286" x2="144" y2="286"/>
      ${inlineString(BASS_STRINGS, BASS_HEADSTOCK_STRINGS, 3, 40, 138, 226)}
      ${inlineString(BASS_STRINGS, BASS_HEADSTOCK_STRINGS, 2, 96, 128, 226)}
      ${inlineString(BASS_STRINGS, BASS_HEADSTOCK_STRINGS, 1, 152, 118, 226)}
      ${inlineString(BASS_STRINGS, BASS_HEADSTOCK_STRINGS, 0, 208, 108, 226)}
    </svg>
  `;
}

function headstockDefs(): string {
  return `
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6a4324"/>
          <stop offset="100%" stop-color="#3d2614"/>
        </linearGradient>
        <linearGradient id="board" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2a1b10"/>
          <stop offset="100%" stop-color="#1a110b"/>
        </linearGradient>
      </defs>
  `;
}

function pairedString(
  strings: readonly TunerString[],
  layout: readonly HeadstockString[],
  index: number,
  path: string,
  pegX: number,
  pegY: number,
  postX: number,
): string {
  return stringGroup(strings, index, path, pegX, pegY, postX, layout[index]!.thickness);
}

function inlineString(
  strings: readonly TunerString[],
  layout: readonly InlineHeadstockString[],
  index: number,
  pegY: number,
  nutX: number,
  nutY: number,
): string {
  const path = `M48 ${pegY} H78 L${nutX} ${nutY} V${nutY + 98}`;
  return stringGroup(strings, index, path, 48, pegY, 78, layout[index]!.thickness);
}

function stringGroup(
  strings: readonly TunerString[],
  index: number,
  path: string,
  pegX: number,
  pegY: number,
  postX: number,
  thickness: number,
): string {
  return `
    <g class="hs-string" data-index="${index}" role="button" tabindex="0" aria-label="${strings[index]!.casual}">
      <path class="hs-line" d="${path}" stroke-width="${thickness}"/>
      <circle class="hs-peg" cx="${pegX}" cy="${pegY}" r="12"/>
      <circle class="hs-post" cx="${postX}" cy="${pegY}" r="4.5"/>
      <text class="hs-check" x="${pegX}" y="${pegY + 4}" text-anchor="middle">✓</text>
    </g>
  `;
}
