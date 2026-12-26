import type { InstrumentId } from "../instruments";
import {
  BANJO_STRINGS,
  BARITONE_STRINGS,
  BASS_STRINGS,
  BOUZOUKI_STRINGS,
  CELLO_STRINGS,
  FIVE_STRING_BASS_STRINGS,
  GUITALELE_STRINGS,
  KALIMBA_STRINGS,
  MANDOLIN_STRINGS,
  SEVEN_STRING_STRINGS,
  STANDARD_STRINGS,
  TENOR_BANJO_STRINGS,
  TWELVE_STRING_STRINGS,
  UKULELE_STRINGS,
  VIOLA_STRINGS,
  VIOLIN_STRINGS,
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

/** Player-facing 2+2 bowed pegbox layout. Index matches the instrument strings. */
export const BOWED_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 2.4 },
  { index: 1, side: "left", slot: "top", thickness: 2.0 },
  { index: 2, side: "right", slot: "top", thickness: 1.6 },
  { index: 3, side: "right", slot: "bottom", thickness: 1.3 },
];

export const DOUBLE_BASS_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 3.6 },
  { index: 1, side: "left", slot: "top", thickness: 3.1 },
  { index: 2, side: "right", slot: "top", thickness: 2.6 },
  { index: 3, side: "right", slot: "bottom", thickness: 2.2 },
];

/** Player-facing 2+2 folk layout used by mandolin, tenor banjo, and bouzouki. */
export const FOLK_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 2.3 },
  { index: 1, side: "left", slot: "top", thickness: 1.9 },
  { index: 2, side: "right", slot: "top", thickness: 1.6 },
  { index: 3, side: "right", slot: "bottom", thickness: 1.3 },
];

/** 5-string banjo: index 0 is the short 5th string on the side peg. */
export const BANJO_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 1.2 },
  { index: 1, side: "left", slot: "bottom", thickness: 2.4 },
  { index: 2, side: "left", slot: "top", thickness: 2.0 },
  { index: 3, side: "right", slot: "top", thickness: 1.6 },
  { index: 4, side: "right", slot: "bottom", thickness: 1.4 },
];

/** Player-facing 6+6 12-string layout. Index matches TWELVE_STRING_STRINGS. */
export const TWELVE_STRING_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 3.2 },
  { index: 1, side: "left", slot: "middle", thickness: 2.7 },
  { index: 2, side: "left", slot: "top", thickness: 2.2 },
  { index: 3, side: "right", slot: "top", thickness: 1.8 },
  { index: 4, side: "right", slot: "middle", thickness: 1.4 },
  { index: 5, side: "right", slot: "bottom", thickness: 1.1 },
];

/** Player-facing 4+3 7-string layout. Index matches SEVEN_STRING_STRINGS. */
export const SEVEN_STRING_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 3.5 },
  { index: 1, side: "left", slot: "middle", thickness: 3.0 },
  { index: 2, side: "left", slot: "top", thickness: 2.5 },
  { index: 3, side: "left", slot: "top", thickness: 2.1 },
  { index: 4, side: "right", slot: "top", thickness: 1.7 },
  { index: 5, side: "right", slot: "middle", thickness: 1.4 },
  { index: 6, side: "right", slot: "bottom", thickness: 1.1 },
];

/** Player-facing 3+3 baritone layout. Index matches BARITONE_STRINGS. */
export const BARITONE_HEADSTOCK_STRINGS: readonly HeadstockString[] = [
  { index: 0, side: "left", slot: "bottom", thickness: 3.5 },
  { index: 1, side: "left", slot: "middle", thickness: 2.9 },
  { index: 2, side: "left", slot: "top", thickness: 2.4 },
  { index: 3, side: "right", slot: "top", thickness: 1.9 },
  { index: 4, side: "right", slot: "middle", thickness: 1.5 },
  { index: 5, side: "right", slot: "bottom", thickness: 1.2 },
];

/** Player-facing 5-in-line bass layout, tip to nut: G down to B. */
export const FIVE_STRING_BASS_HEADSTOCK_STRINGS: readonly InlineHeadstockString[] = [
  { index: 0, thickness: 4.1 },
  { index: 1, thickness: 3.6 },
  { index: 2, thickness: 3.1 },
  { index: 3, thickness: 2.6 },
  { index: 4, thickness: 2.2 },
];

/** Physical left-to-right order of a standard 17-key C major kalimba (indexes into KALIMBA_STRINGS). */
export const KALIMBA_TINE_ORDER: readonly number[] = [
  15, 13, 11, 9, 7, 5, 3, 1, 0, 2, 4, 6, 8, 10, 12, 14, 16,
];

export function renderHeadstock(container: HTMLElement, instrument: InstrumentId = "acoustic-guitar"): void {
  if (instrument === "kalimba") {
    container.innerHTML = kalimbaMarkup();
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
  if (instrument === "twelve-string-guitar") {
    container.innerHTML = twelveStringMarkup();
    return;
  }
  if (instrument === "seven-string-guitar") {
    container.innerHTML = sevenStringMarkup();
    return;
  }
  if (instrument === "baritone-guitar") {
    container.innerHTML = baritoneMarkup();
    return;
  }
  if (instrument === "five-string-bass") {
    container.innerHTML = fiveStringBassMarkup();
    return;
  }
  if (instrument === "violin") {
    container.innerHTML = bowedMarkup(VIOLIN_STRINGS, BOWED_HEADSTOCK_STRINGS, "Violin pegbox facing the player");
    return;
  }
  if (instrument === "viola") {
    container.innerHTML = bowedMarkup(VIOLA_STRINGS, BOWED_HEADSTOCK_STRINGS, "Viola pegbox facing the player");
    return;
  }
  if (instrument === "cello") {
    container.innerHTML = bowedMarkup(CELLO_STRINGS, BOWED_HEADSTOCK_STRINGS, "Cello pegbox facing the player");
    return;
  }
  if (instrument === "double-bass") {
    container.innerHTML = bowedMarkup(
      BASS_STRINGS,
      DOUBLE_BASS_HEADSTOCK_STRINGS,
      "Double bass pegbox facing the player",
      true,
    );
    return;
  }
  if (instrument === "mandolin") {
    container.innerHTML = folkMarkup(
      MANDOLIN_STRINGS,
      FOLK_HEADSTOCK_STRINGS,
      "Mandolin headstock facing the player",
      "mandolin",
    );
    return;
  }
  if (instrument === "banjo") {
    container.innerHTML = banjoMarkup();
    return;
  }
  if (instrument === "tenor-banjo") {
    container.innerHTML = folkMarkup(
      TENOR_BANJO_STRINGS,
      FOLK_HEADSTOCK_STRINGS,
      "Tenor banjo headstock facing the player",
      "banjo",
    );
    return;
  }
  if (instrument === "bouzouki") {
    container.innerHTML = folkMarkup(
      BOUZOUKI_STRINGS,
      FOLK_HEADSTOCK_STRINGS,
      "Bouzouki headstock facing the player",
      "bouzouki",
    );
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

function guitaleleMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="Guitalele headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M58 16c0-10 10-14 22-14h60c12 0 22 4 22 14v172c0 8-6 14-14 14H72c-8 0-14-6-14-14V16z"/>
      <rect class="headstock-slot" x="78" y="28" width="18" height="148" rx="8"/>
      <rect class="headstock-slot" x="124" y="28" width="18" height="148" rx="8"/>
      <rect class="headstock-board" x="70" y="198" width="80" height="94" rx="4"/>
      <rect class="headstock-nut" x="68" y="194" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="228" x2="148" y2="228"/>
      <line class="headstock-fret" x1="72" y1="258" x2="148" y2="258"/>
      ${pairedString(GUITALELE_STRINGS, HEADSTOCK_STRINGS, 0, "M40 176 H70 L80 198 V292", 40, 176, 70)}
      ${pairedString(GUITALELE_STRINGS, HEADSTOCK_STRINGS, 1, "M40 122 H70 L92 198 V292", 40, 122, 70)}
      ${pairedString(GUITALELE_STRINGS, HEADSTOCK_STRINGS, 2, "M40 68 H70 L104 198 V292", 40, 68, 70)}
      ${pairedString(GUITALELE_STRINGS, HEADSTOCK_STRINGS, 3, "M180 68 H150 L116 198 V292", 180, 68, 150)}
      ${pairedString(GUITALELE_STRINGS, HEADSTOCK_STRINGS, 4, "M180 122 H150 L128 198 V292", 180, 122, 150)}
      ${pairedString(GUITALELE_STRINGS, HEADSTOCK_STRINGS, 5, "M180 176 H150 L140 198 V292", 180, 176, 150)}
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

function folkMarkup(
  strings: readonly TunerString[],
  layout: readonly HeadstockString[],
  label: string,
  style: "mandolin" | "banjo" | "bouzouki",
): string {
  const head =
    style === "mandolin"
      ? `<path class="headstock-wood" d="M78 18c0-10 12-16 32-16s32 6 32 16v168c0 8-6 14-14 14H92c-8 0-14-6-14-14V18z"/>`
      : style === "bouzouki"
        ? `<path class="headstock-wood" d="M70 20c0-10 10-16 22-16h36c12 0 22 6 22 16v166c0 8-6 14-14 14H84c-8 0-14-6-14-14V20z"/>
      <rect class="headstock-slot" x="86" y="36" width="16" height="132" rx="7"/>
      <rect class="headstock-slot" x="118" y="36" width="16" height="132" rx="7"/>`
        : `<path class="headstock-wood" d="M72 24c0-10 10-16 22-16h32c12 0 22 6 22 16v162c0 8-6 14-14 14H86c-8 0-14-6-14-14V24z"/>`;
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="${label}">
      ${headstockDefs()}
      ${head}
      <rect class="headstock-board" x="78" y="198" width="64" height="94" rx="4"/>
      <rect class="headstock-nut" x="76" y="194" width="68" height="8" rx="2"/>
      <line class="headstock-fret" x1="80" y1="228" x2="140" y2="228"/>
      <line class="headstock-fret" x1="80" y1="258" x2="140" y2="258"/>
      ${pairedString(strings, layout, 0, "M48 158 H78 L86 198 V292", 48, 158, 78)}
      ${pairedString(strings, layout, 1, "M48 62 H78 L98 198 V292", 48, 62, 78)}
      ${pairedString(strings, layout, 2, "M172 62 H142 L122 198 V292", 172, 62, 142)}
      ${pairedString(strings, layout, 3, "M172 158 H142 L134 198 V292", 172, 158, 142)}
    </svg>
  `;
}

function banjoMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 320" role="img" aria-label="Five-string banjo headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M74 16c0-8 10-14 22-14h28c12 0 22 6 22 14v150c0 8-6 14-14 14H88c-8 0-14-6-14-14V16z"/>
      <rect class="headstock-board" x="78" y="178" width="64" height="142" rx="4"/>
      <rect class="headstock-nut" x="76" y="174" width="68" height="8" rx="2"/>
      <line class="headstock-fret" x1="80" y1="214" x2="140" y2="214"/>
      <line class="headstock-fret" x1="80" y1="250" x2="140" y2="250"/>
      <line class="headstock-fret" x1="80" y1="286" x2="140" y2="286"/>
      ${pairedString(BANJO_STRINGS, BANJO_HEADSTOCK_STRINGS, 0, "M42 236 H78 L92 178 V320", 42, 236, 78)}
      ${pairedString(BANJO_STRINGS, BANJO_HEADSTOCK_STRINGS, 1, "M48 132 H78 L86 178 V320", 48, 132, 78)}
      ${pairedString(BANJO_STRINGS, BANJO_HEADSTOCK_STRINGS, 2, "M48 52 H78 L98 178 V320", 48, 52, 78)}
      ${pairedString(BANJO_STRINGS, BANJO_HEADSTOCK_STRINGS, 3, "M172 52 H142 L122 178 V320", 172, 52, 142)}
      ${pairedString(BANJO_STRINGS, BANJO_HEADSTOCK_STRINGS, 4, "M172 132 H142 L134 178 V320", 172, 132, 142)}
    </svg>
  `;
}

function bowedMarkup(
  strings: readonly TunerString[],
  layout: readonly HeadstockString[],
  label: string,
  geared = false,
): string {
  const pegRadius = geared ? 13 : 12;
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="${label}">
      ${headstockDefs()}
      <path class="headstock-wood" d="M96 38c-2-16 8-30 24-30 14 0 24 12 22 24-1 8-8 14-16 12-6-1-8-8-4-12 3-3 8-2 8 2"/>
      <path class="headstock-scroll" d="M118 18c8 1 12 8 8 14-3 4-9 4-11 0"/>
      <path class="headstock-wood" d="M74 42c0-8 8-12 18-12h36c10 0 18 4 18 12v144c0 8-6 14-14 14H88c-8 0-14-6-14-14V42z"/>
      <rect class="headstock-board" x="78" y="198" width="64" height="94" rx="4"/>
      <rect class="headstock-nut" x="76" y="194" width="68" height="8" rx="2"/>
      <line class="headstock-fret" x1="80" y1="228" x2="140" y2="228"/>
      <line class="headstock-fret" x1="80" y1="258" x2="140" y2="258"/>
      ${pairedString(strings, layout, 0, "M48 158 H78 L86 198 V292", 48, 158, 78, pegRadius)}
      ${pairedString(strings, layout, 1, "M48 62 H78 L98 198 V292", 48, 62, 78, pegRadius)}
      ${pairedString(strings, layout, 2, "M172 62 H142 L122 198 V292", 172, 62, 142, pegRadius)}
      ${pairedString(strings, layout, 3, "M172 158 H142 L134 198 V292", 172, 158, 142, pegRadius)}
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

function twelveStringMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 340" role="img" aria-label="12-string guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M58 14c0-10 10-16 22-16h60c12 0 22 6 22 16v196c0 8-6 14-14 14H72c-8 0-14-6-14-14V14z"/>
      <rect class="headstock-board" x="70" y="226" width="80" height="114" rx="4"/>
      <rect class="headstock-nut" x="68" y="222" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="262" x2="148" y2="262"/>
      <line class="headstock-fret" x1="72" y1="298" x2="148" y2="298"/>
      ${coursePair(0, 44, 188, 168, 76, 80, 86, 226, 340)}
      ${coursePair(1, 44, 128, 108, 76, 92, 98, 226, 340)}
      ${coursePair(2, 44, 68, 48, 76, 104, 110, 226, 340)}
      ${coursePair(3, 176, 48, 68, 144, 116, 110, 226, 340)}
      ${coursePair(4, 176, 108, 128, 144, 128, 122, 226, 340)}
      ${coursePair(5, 176, 168, 188, 144, 140, 134, 226, 340)}
    </svg>
  `;
}

function sevenStringMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 320" role="img" aria-label="7-string guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M60 16c0-10 10-16 22-16h56c12 0 22 6 22 16v176c0 8-6 14-14 14H74c-8 0-14-6-14-14V16z"/>
      <rect class="headstock-board" x="70" y="210" width="80" height="110" rx="4"/>
      <rect class="headstock-nut" x="68" y="206" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="244" x2="148" y2="244"/>
      <line class="headstock-fret" x1="72" y1="278" x2="148" y2="278"/>
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 0, "M42 188 H74 L78 210 V320", 42, 188, 74)}
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 1, "M42 144 H74 L90 210 V320", 42, 144, 74)}
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 2, "M42 100 H74 L102 210 V320", 42, 100, 74)}
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 3, "M42 56 H74 L114 210 V320", 42, 56, 74)}
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 4, "M178 72 H146 L126 210 V320", 178, 72, 146)}
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 5, "M178 124 H146 L138 210 V320", 178, 124, 146)}
      ${pairedString(SEVEN_STRING_STRINGS, SEVEN_STRING_HEADSTOCK_STRINGS, 6, "M178 176 H146 L142 210 V320", 178, 176, 146)}
    </svg>
  `;
}

function baritoneMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="Baritone guitar headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M62 18c0-10 10-16 22-16h52c12 0 22 6 22 16v168c0 8-6 14-14 14H76c-8 0-14-6-14-14V18z"/>
      <rect class="headstock-board" x="70" y="198" width="80" height="94" rx="4"/>
      <rect class="headstock-nut" x="68" y="194" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="228" x2="148" y2="228"/>
      <line class="headstock-fret" x1="72" y1="258" x2="148" y2="258"/>
      ${pairedString(BARITONE_STRINGS, BARITONE_HEADSTOCK_STRINGS, 0, "M44 176 H76 L80 198 V292", 44, 176, 76)}
      ${pairedString(BARITONE_STRINGS, BARITONE_HEADSTOCK_STRINGS, 1, "M44 122 H76 L92 198 V292", 44, 122, 76)}
      ${pairedString(BARITONE_STRINGS, BARITONE_HEADSTOCK_STRINGS, 2, "M44 68 H76 L104 198 V292", 44, 68, 76)}
      ${pairedString(BARITONE_STRINGS, BARITONE_HEADSTOCK_STRINGS, 3, "M176 68 H144 L116 198 V292", 176, 68, 144)}
      ${pairedString(BARITONE_STRINGS, BARITONE_HEADSTOCK_STRINGS, 4, "M176 122 H144 L128 198 V292", 176, 122, 144)}
      ${pairedString(BARITONE_STRINGS, BARITONE_HEADSTOCK_STRINGS, 5, "M176 176 H144 L140 198 V292", 176, 176, 144)}
    </svg>
  `;
}

function fiveStringBassMarkup(): string {
  return `
    <svg class="headstock-svg" viewBox="0 0 220 340" role="img" aria-label="Five-string bass headstock facing the player">
      ${headstockDefs()}
      <path class="headstock-wood" d="M84 14c0-8 8-12 20-12h30c14 0 24 8 24 20v196c0 8-6 14-14 14H84c-8 0-14-6-14-14V26c0-7 6-12 14-12z"/>
      <rect class="headstock-board" x="74" y="242" width="72" height="98" rx="4"/>
      <rect class="headstock-nut" x="72" y="238" width="76" height="8" rx="2"/>
      <line class="headstock-fret" x1="76" y1="274" x2="144" y2="274"/>
      <line class="headstock-fret" x1="76" y1="306" x2="144" y2="306"/>
      ${inlineString(FIVE_STRING_BASS_STRINGS, FIVE_STRING_BASS_HEADSTOCK_STRINGS, 4, 32, 140, 242)}
      ${inlineString(FIVE_STRING_BASS_STRINGS, FIVE_STRING_BASS_HEADSTOCK_STRINGS, 3, 78, 132, 242)}
      ${inlineString(FIVE_STRING_BASS_STRINGS, FIVE_STRING_BASS_HEADSTOCK_STRINGS, 2, 124, 124, 242)}
      ${inlineString(FIVE_STRING_BASS_STRINGS, FIVE_STRING_BASS_HEADSTOCK_STRINGS, 1, 170, 116, 242)}
      ${inlineString(FIVE_STRING_BASS_STRINGS, FIVE_STRING_BASS_HEADSTOCK_STRINGS, 0, 216, 108, 242)}
    </svg>
  `;
}

function coursePair(
  index: number,
  pegX: number,
  pegY1: number,
  pegY2: number,
  postX: number,
  nutX1: number,
  nutX2: number,
  nutY: number,
  endY: number,
): string {
  const thickness = TWELVE_STRING_HEADSTOCK_STRINGS[index]!.thickness;
  const companion = Math.max(1, thickness - 0.7);
  const path1 = `M${pegX} ${pegY1} H${postX} L${nutX1} ${nutY} V${endY}`;
  const path2 = `M${pegX} ${pegY2} H${postX} L${nutX2} ${nutY} V${endY}`;
  return `
    <g class="hs-string" data-index="${index}" role="button" tabindex="0" aria-label="${TWELVE_STRING_STRINGS[index]!.casual}">
      <path class="hs-line" d="${path1}" stroke-width="${thickness}"/>
      <path class="hs-line" d="${path2}" stroke-width="${companion}"/>
      <circle class="hs-peg" cx="${pegX}" cy="${pegY1}" r="10"/>
      <circle class="hs-peg" cx="${pegX}" cy="${pegY2}" r="10"/>
      <circle class="hs-post" cx="${postX}" cy="${pegY1}" r="4"/>
      <circle class="hs-post" cx="${postX}" cy="${pegY2}" r="4"/>
      <text class="hs-check" x="${pegX}" y="${(pegY1 + pegY2) / 2 + 4}" text-anchor="middle">✓</text>
    </g>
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
  pegRadius = 12,
): string {
  return stringGroup(
    strings,
    index,
    path,
    pegX,
    pegY,
    postX,
    layout[index]!.thickness,
    pegRadius,
    pegRadius > 12,
  );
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
  pegRadius = 12,
  geared = false,
): string {
  const gear = geared
    ? `<circle class="hs-gear" cx="${pegX}" cy="${pegY}" r="${pegRadius + 3.5}"/>`
    : "";
  return `
    <g class="hs-string" data-index="${index}" role="button" tabindex="0" aria-label="${strings[index]!.casual}">
      <path class="hs-line" d="${path}" stroke-width="${thickness}"/>
      ${gear}
      <circle class="hs-peg" cx="${pegX}" cy="${pegY}" r="${pegRadius}"/>
      <circle class="hs-post" cx="${postX}" cy="${pegY}" r="4.5"/>
      <text class="hs-check" x="${pegX}" y="${pegY + 4}" text-anchor="middle">✓</text>
    </g>
  `;
}

function kalimbaMarkup(): string {
  const step = 17.5;
  const startX = 30;
  const tineW = 14;
  const topY = 14;
  const tines = KALIMBA_TINE_ORDER.map((index, slot) => {
    const tine = KALIMBA_STRINGS[index]!;
    const cx = startX + slot * step;
    const x = cx - tineW / 2;
    const dist = Math.abs(slot - 8);
    const height = 136 - dist * 7.5;
    const labelY = topY + height - 9;
    const isCenter = index === 0;
    return `
      <g class="hs-string kalimba-tine${isCenter ? " is-center" : ""}" data-index="${index}" role="button" tabindex="0" aria-label="${tine.casual}">
        <rect class="hs-tine" x="${x.toFixed(1)}" y="${topY}" width="${tineW}" height="${height.toFixed(1)}" rx="5"/>
        <text class="hs-tine-label" x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle">${tine.label}</text>
        <text class="hs-check kalimba-check" x="${cx.toFixed(1)}" y="55" text-anchor="middle">✓</text>
      </g>
    `;
  }).join("");

  return `
    <svg class="headstock-svg kalimba-svg" viewBox="0 0 340 168" role="img" aria-label="17-key C major kalimba facing the player">
      ${headstockDefs()}
      <rect class="headstock-wood" x="14" y="6" width="312" height="156" rx="18"/>
      <circle class="kalimba-hole" cx="170" cy="116" r="24"/>
      <rect class="kalimba-bar" x="22" y="18" width="296" height="5" rx="2.5"/>
      <rect class="kalimba-bridge" x="20" y="34" width="300" height="8" rx="3"/>
      ${tines}
    </svg>
  `;
}
