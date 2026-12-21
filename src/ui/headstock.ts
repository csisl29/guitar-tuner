import { STANDARD_STRINGS } from "../pitch/notes";

/** Player-facing 3+3 headstock layout. Index matches STANDARD_STRINGS. */
export const HEADSTOCK_STRINGS = [
  { index: 0, side: "left", slot: "bottom", thickness: 3.4 },
  { index: 1, side: "left", slot: "middle", thickness: 2.8 },
  { index: 2, side: "left", slot: "top", thickness: 2.3 },
  { index: 3, side: "right", slot: "top", thickness: 1.8 },
  { index: 4, side: "right", slot: "middle", thickness: 1.4 },
  { index: 5, side: "right", slot: "bottom", thickness: 1.1 },
] as const;

export function renderHeadstock(container: HTMLElement): void {
  container.innerHTML = `
    <svg class="headstock-svg" viewBox="0 0 220 292" role="img" aria-label="Guitar headstock facing the player">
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

      <path class="headstock-wood" d="M62 18c0-10 10-16 22-16h52c12 0 22 6 22 16v168c0 8-6 14-14 14H76c-8 0-14-6-14-14V18z"/>
      <rect class="headstock-board" x="70" y="198" width="80" height="94" rx="4"/>
      <rect class="headstock-nut" x="68" y="194" width="84" height="8" rx="2"/>
      <line class="headstock-fret" x1="72" y1="228" x2="148" y2="228"/>
      <line class="headstock-fret" x1="72" y1="258" x2="148" y2="258"/>

      ${stringMarkup(0, "M44 176 H76 L80 198 V292", 44, 176)}
      ${stringMarkup(1, "M44 122 H76 L92 198 V292", 44, 122)}
      ${stringMarkup(2, "M44 68 H76 L104 198 V292", 44, 68)}
      ${stringMarkup(3, "M176 68 H144 L116 198 V292", 176, 68)}
      ${stringMarkup(4, "M176 122 H144 L128 198 V292", 176, 122)}
      ${stringMarkup(5, "M176 176 H144 L140 198 V292", 176, 176)}
    </svg>
  `;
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

function stringMarkup(
  index: number,
  path: string,
  pegX: number,
  pegY: number,
): string {
  const thickness = HEADSTOCK_STRINGS[index]!.thickness;
  return `
    <g class="hs-string" data-index="${index}" role="button" tabindex="0" aria-label="${STANDARD_STRINGS[index]!.casual}">
      <path class="hs-line" d="${path}" stroke-width="${thickness}"/>
      <circle class="hs-peg" cx="${pegX}" cy="${pegY}" r="13"/>
      <circle class="hs-post" cx="${index < 3 ? 76 : 144}" cy="${pegY}" r="4.5"/>
      <text class="hs-check" x="${pegX}" y="${pegY + 4}" text-anchor="middle">✓</text>
    </g>
  `;
}
