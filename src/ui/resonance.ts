/**
 * Resonance display: an alternative to the needle-and-dial gauge.
 *
 * It only draws. It reads the same smoothed cents value and in-tune flag that
 * the dial uses, so pitch detection and the in-tune thresholds are untouched.
 *
 * The picture is a row of upright bars, like a soft equaliser. Far from the
 * note the bars ripple; as the pitch gets closer they settle into a smooth,
 * even shape, and when the string is in tune they turn green with a tick in
 * the middle. Flat leans the shape to the left (blue), sharp to the right
 * (orange), matching the dial's colours.
 */

export interface ResonanceColours {
  idle: string;
  flat: string;
  sharp: string;
  inTune: string;
  track: string;
}

const COLOURS: ResonanceColours = {
  idle: "#b8c2bd",
  flat: "#1d4ed8",
  sharp: "#c2410c",
  inTune: "#15803d",
  track: "#dfe5e2",
};

const BAR_COUNT = 21;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * How settled the bars are: 0 = far from the note (lively ripple),
 * 1 = in tune (calm, even shape).
 */
export function resonanceSettled(cents: number | null, inTune: boolean): number {
  if (cents === null) {
    return 0;
  }
  if (inTune) {
    return 1;
  }
  return clamp(1 - Math.abs(cents) / 50, 0, 0.92);
}

/** Height (0..1) of one bar at a moment in time. Exported for tests. */
export function resonanceBarHeight(
  index: number,
  count: number,
  cents: number | null,
  inTune: boolean,
  timeMs: number,
): number {
  const x = count <= 1 ? 0.5 : index / (count - 1); // 0..1 across the row
  const centre = Math.sin(Math.PI * x); // 0 at the edges, 1 in the middle
  const settled = resonanceSettled(cents, inTune);

  // Calm shape: a smooth hill centred in the middle.
  const calm = 0.22 + 0.78 * Math.pow(centre, 1.4);

  if (cents === null) {
    // Idle: low, quiet bars with a very gentle breathing motion.
    const breath = 0.5 + 0.5 * Math.sin(timeMs / 900 + x * Math.PI * 2);
    return 0.08 + 0.1 * centre + 0.03 * breath;
  }

  // Lively shape: a ripple that travels, leaning towards the flat or sharp side.
  const lean = clamp(cents / 50, -1, 1);
  const direction = lean < 0 ? 1 : -1;
  const phase = (timeMs / 1000) * (2.2 + 3 * Math.abs(lean)) * direction;
  const ripple = 0.5 + 0.5 * Math.sin(x * Math.PI * 5 + phase * Math.PI * 2);
  const leanShape = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(Math.PI * (x - (0.5 + lean * 0.3))));
  const lively = (0.18 + 0.82 * ripple) * leanShape;

  const mix = lively * (1 - settled) + calm * settled;
  return clamp(mix, 0.06, 1);
}

export function resonanceColour(cents: number | null, inTune: boolean): string {
  if (cents === null) {
    return COLOURS.idle;
  }
  if (inTune) {
    return COLOURS.inTune;
  }
  return cents < 0 ? COLOURS.flat : COLOURS.sharp;
}

export function drawResonance(
  canvas: HTMLCanvasElement,
  cents: number | null,
  inTune: boolean,
  timeMs: number,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssWidth = canvas.clientWidth || 360;
  const cssHeight = canvas.clientHeight || 120;
  if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  const labelSpace = 16;
  const top = 6;
  const bottom = cssHeight - labelSpace;
  const height = Math.max(10, bottom - top);
  const side = Math.max(18, cssWidth * 0.06);
  const width = cssWidth - side * 2;
  const slot = width / BAR_COUNT;
  const barWidth = Math.max(3, slot * 0.56);
  const colour = resonanceColour(cents, inTune);

  // Baseline track.
  ctx.fillStyle = COLOURS.track;
  ctx.beginPath();
  ctx.roundRect(side, bottom + 3, width, 3, 1.5);
  ctx.fill();

  ctx.fillStyle = colour;
  for (let i = 0; i < BAR_COUNT; i++) {
    const h = resonanceBarHeight(i, BAR_COUNT, cents, inTune, timeMs) * height;
    const x = side + slot * i + (slot - barWidth) / 2;
    ctx.beginPath();
    ctx.roundRect(x, bottom - h, barWidth, h, barWidth / 2);
    ctx.fill();
  }

  // Flat and sharp labels, same as the dial.
  ctx.fillStyle = "#55616e";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("♭", side - 9, bottom + 2);
  ctx.fillText("♯", cssWidth - side + 9, bottom + 2);
}
