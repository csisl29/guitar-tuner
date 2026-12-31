import { type ChordVoicing } from "./catalog";
import { type StringVerdict } from "./analyze";

export type DiagramStringState = "idle" | StringVerdict;

/**
 * Renders a crisp, accessible SVG chord diagram matching the site's light
 * emerald theme. Strings run left-to-right from thickest/top to thinnest (1st).
 * Supports open chords, barre chords with a barre bar, and up-the-neck
 * voicings with a fret-number label (e.g. "5fr").
 */
export function renderChordDiagramSvg(
  chord: ChordVoicing,
  states?: readonly DiagramStringState[],
): string {
  const count = chord.strings.length;
  const baseFret = chord.baseFret ?? 1;
  const fretted = chord.strings
    .map((s) => s.fret)
    .filter((f): f is number => f !== null && f > 0);
  const maxFret = fretted.length > 0 ? Math.max(...fretted) : baseFret;
  const fretRows = Math.max(4, maxFret - baseFret + 1);

  const width = count === 6 ? 276 : 224;
  const height = 204;

  const padLeft = baseFret > 1 ? (count === 6 ? 44 : 46) : count === 6 ? 34 : 40;
  const padRight = count === 6 ? 28 : 34;
  const gridLeft = padLeft;
  const gridRight = width - padRight;
  const gridWidth = gridRight - gridLeft;
  const stepX = gridWidth / (count - 1);

  const nutY = 34;
  const gridHeight = 124;
  const stepY = gridHeight / fretRows;
  const noteY = nutY + gridHeight + 28;

  const stringX = (idx: number) => gridLeft + idx * stepX;

  const parts: string[] = [];
  parts.push(
    '<svg class="chord-svg" viewBox="0 0 ' +
      width +
      " " +
      height +
      '" role="img" aria-label="' +
      chord.name +
      " chord diagram (" +
      chord.shape +
      ')">',
  );

  // Horizontal fret lines
  for (let f = 1; f <= fretRows; f++) {
    const y = nutY + f * stepY;
    parts.push(
      '<line class="chord-fret" x1="' +
        gridLeft +
        '" y1="' +
        y +
        '" x2="' +
        gridRight +
        '" y2="' +
        y +
        '" />',
    );
  }

  // Nut (at fret 1) or top fret line + fret-number label (up the neck)
  if (baseFret <= 1) {
    parts.push(
      '<rect class="chord-nut" x="' +
        (gridLeft - 2) +
        '" y="' +
        (nutY - 4) +
        '" width="' +
        (gridWidth + 4) +
        '" height="6" rx="2" />',
    );
  } else {
    parts.push(
      '<line class="chord-fret" x1="' +
        gridLeft +
        '" y1="' +
        nutY +
        '" x2="' +
        gridRight +
        '" y2="' +
        nutY +
        '" />',
    );
    const labelY = nutY + 0.5 * stepY;
    parts.push(
      '<text class="chord-fret-label" x="' +
        (gridLeft - 11) +
        '" y="' +
        labelY +
        '" text-anchor="end" dominant-baseline="central">' +
        baseFret +
        "fr</text>",
    );
  }

  // Vertical string lines
  chord.strings.forEach((s, idx) => {
    const x = stringX(idx);
    const state: DiagramStringState = states?.[idx] ?? (s.fret === null ? "muted" : "idle");
    const thickness = count === 6 ? (2.3 - idx * 0.24).toFixed(2) : "1.6";
    parts.push(
      '<line class="chord-string state-' +
        state +
        '" x1="' +
        x +
        '" y1="' +
        nutY +
        '" x2="' +
        x +
        '" y2="' +
        (nutY + gridHeight) +
        '" stroke-width="' +
        thickness +
        '" />',
    );
  });

  // Optional barre bar across strings
  const barre = chord.barre;
  if (barre && barre.fret >= baseFret && barre.fret < baseFret + fretRows) {
    const x1 = stringX(barre.fromIndex);
    const x2 = stringX(barre.toIndex);
    const cy = nutY + (barre.fret - baseFret + 0.5) * stepY;
    const barR = 10;
    parts.push(
      '<rect class="chord-barre" x="' +
        (x1 - barR) +
        '" y="' +
        (cy - barR) +
        '" width="' +
        (x2 - x1 + barR * 2) +
        '" height="' +
        barR * 2 +
        '" rx="' +
        barR +
        '" />',
    );
  }

  // Markers, finger dots, and note names
  chord.strings.forEach((s, idx) => {
    const x = stringX(idx);
    const state: DiagramStringState = states?.[idx] ?? (s.fret === null ? "muted" : "idle");

    if (s.fret === null) {
      const r = 5.5;
      const cy = 16;
      parts.push(
        '<path class="chord-marker-x state-' +
          state +
          '" d="M' +
          (x - r) +
          " " +
          (cy - r) +
          " L" +
          (x + r) +
          " " +
          (cy + r) +
          " M" +
          (x + r) +
          " " +
          (cy - r) +
          " L" +
          (x - r) +
          " " +
          (cy + r) +
          '" />',
      );
    } else if (s.fret === 0) {
      parts.push(
        '<circle class="chord-marker-o state-' + state + '" cx="' + x + '" cy="16" r="6" />',
      );
    } else if (s.fret >= baseFret && s.fret < baseFret + fretRows) {
      const cy = nutY + (s.fret - baseFret + 0.5) * stepY;
      const onBarre =
        barre !== undefined &&
        s.fret === barre.fret &&
        idx >= barre.fromIndex &&
        idx <= barre.toIndex;
      const dotRadius = onBarre ? 9.5 : 11;
      const dotClass = onBarre ? "chord-dot chord-barre-dot" : "chord-dot";
      parts.push(
        '<circle class="' +
          dotClass +
          " state-" +
          state +
          '" cx="' +
          x +
          '" cy="' +
          cy +
          '" r="' +
          dotRadius +
          '" />',
      );
      if (s.finger !== null && (!onBarre || idx === barre!.fromIndex)) {
        parts.push(
          '<text class="chord-finger" x="' +
            x +
            '" y="' +
            (cy + 0.5) +
            '" text-anchor="middle" dominant-baseline="central">' +
            s.finger +
            "</text>",
        );
      }
    }

    const label = s.noteName ?? "x";
    parts.push(
      '<text class="chord-note state-' +
        state +
        '" x="' +
        x +
        '" y="' +
        noteY +
        '" text-anchor="middle">' +
        label +
        "</text>",
    );
  });

  parts.push("</svg>");
  return parts.join("");
}
