import { type ChordVoicing } from "./catalog";
import { type StringVerdict } from "./analyze";

export type DiagramStringState = "idle" | StringVerdict;

const FRET_ROWS = 4;

/**
 * Renders a crisp, accessible SVG chord diagram matching the site's light
 * emerald theme. Strings run left-to-right from thickest/top to thinnest (1st).
 */
export function renderChordDiagramSvg(
  chord: ChordVoicing,
  states?: readonly DiagramStringState[],
): string {
  const count = chord.strings.length;
  const width = count === 6 ? 260 : 210;
  const height = 204;

  const padX = count === 6 ? 32 : 38;
  const gridLeft = padX;
  const gridRight = width - padX;
  const gridWidth = gridRight - gridLeft;
  const stepX = gridWidth / (count - 1);

  const nutY = 34;
  const gridHeight = 124;
  const stepY = gridHeight / FRET_ROWS;
  const noteY = nutY + gridHeight + 28;

  const stringX = (idx: number) => gridLeft + idx * stepX;

  const parts: string[] = [];
  parts.push(
    '<svg class="chord-svg" viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="' + chord.name + " chord diagram (" + chord.shape + ')">',
  );

  for (let f = 1; f <= FRET_ROWS; f++) {
    const y = nutY + f * stepY;
    parts.push(
      '<line class="chord-fret" x1="' + gridLeft + '" y1="' + y + '" x2="' + gridRight + '" y2="' + y + '" />',
    );
  }

  parts.push(
    '<rect class="chord-nut" x="' + (gridLeft - 2) + '" y="' + (nutY - 4) + '" width="' + (gridWidth + 4) + '" height="6" rx="2" />',
  );

  chord.strings.forEach((s, idx) => {
    const x = stringX(idx);
    const state: DiagramStringState = states?.[idx] ?? (s.fret === null ? "muted" : "idle");
    const thickness = count === 6 ? (2.3 - idx * 0.24).toFixed(2) : "1.6";

    parts.push(
      '<line class="chord-string state-' + state + '" x1="' + x + '" y1="' + nutY + '" x2="' + x + '" y2="' + (nutY + gridHeight) + '" stroke-width="' + thickness + '" />',
    );

    if (s.fret === null) {
      const r = 5.5;
      const cy = 16;
      parts.push(
        '<path class="chord-marker-x state-' + state + '" d="M' + (x - r) + " " + (cy - r) + " L" + (x + r) + " " + (cy + r) + " M" + (x + r) + " " + (cy - r) + " L" + (x - r) + " " + (cy + r) + '" />',
      );
    } else if (s.fret === 0) {
      parts.push(
        '<circle class="chord-marker-o state-' + state + '" cx="' + x + '" cy="16" r="6" />',
      );
    } else if (s.fret >= 1 && s.fret <= FRET_ROWS) {
      const cy = nutY + (s.fret - 0.5) * stepY;
      parts.push(
        '<circle class="chord-dot state-' + state + '" cx="' + x + '" cy="' + cy + '" r="11" />',
      );
      if (s.finger !== null) {
        parts.push(
          '<text class="chord-finger" x="' + x + '" y="' + (cy + 0.5) + '" text-anchor="middle" dominant-baseline="central">' + s.finger + "</text>",
        );
      }
    }

    const label = s.noteName ?? "x";
    parts.push(
      '<text class="chord-note state-' + state + '" x="' + x + '" y="' + noteY + '" text-anchor="middle">' + label + "</text>",
    );
  });

  parts.push("</svg>");
  return parts.join("");
}
