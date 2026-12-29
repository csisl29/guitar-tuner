/**
 * True resonance (spectrum) view.
 *
 * Unlike the old bars display, this analyses the live microphone audio. A
 * second AnalyserNode is connected to the tuner's existing microphone source
 * node (a read-only tap: nothing is added to the pitch-detection chain), and
 * its frequency data is drawn on a logarithmic frequency axis.
 *
 * On string pages a target line marks the selected string's exact frequency,
 * with faint lines at its 2nd and 3rd harmonics. The peak nearest the pitch
 * the tuner detected is highlighted, using the tuner's own cents and in-tune
 * result, so the colours always agree with the dial.
 *
 * The pure functions at the top are exported for unit tests.
 */

export interface SpectrumRange {
  minHz: number;
  maxHz: number;
}

export type SpectrumInstrument =
  | "acoustic-guitar"
  | "ukulele"
  | "baritone-ukulele"
  | "guitalele"
  | "chromatic";

/** Log-frequency window for each page. */
export function spectrumRange(instrument: string | undefined): SpectrumRange {
  switch (instrument) {
    case "ukulele":
      // C4 (262 Hz) to A4 (440 Hz); room below C4 and above the 3rd harmonic of A4.
      return { minHz: 150, maxHz: 2500 };
    case "baritone-ukulele":
      // D3 (147 Hz) to E4 (330 Hz).
      return { minHz: 80, maxHz: 1800 };
    case "chromatic":
      // Any note, roughly C1 to B6, plus some harmonics.
      return { minHz: 30, maxHz: 5000 };
    case "guitalele":
    case "acoustic-guitar":
    default:
      // Guitar E2 (82 Hz) to E4 (330 Hz); guitalele A2 (110 Hz) to A4 (440 Hz).
      return { minHz: 60, maxHz: 1500 };
  }
}

export interface SpectrumTick {
  hz: number;
  label: string;
}

const NOTE_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];

export function noteLabel(midi: number): string {
  const name = NOTE_NAMES[((midi % 12) + 12) % 12]!;
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

export function midiToHz(midi: number, a4 = 440): number {
  return a4 * 2 ** ((midi - 69) / 12);
}

/** Light axis labels: a few note names inside the range. */
export function spectrumTicks(instrument: string | undefined, range: SpectrumRange): SpectrumTick[] {
  const midis: Record<string, number[]> = {
    "acoustic-guitar": [40, 45, 50, 55, 59, 64, 69, 76], // E2 A2 D3 G3 B3 E4 A4 E5
    guitalele: [45, 50, 55, 60, 64, 69, 76], // A2 D3 G3 C4 E4 A4 E5
    "baritone-ukulele": [45, 50, 55, 59, 64, 69, 76],
    ukulele: [55, 60, 64, 67, 69, 76, 81], // G3 C4 E4 G4 A4 E5 A5
    chromatic: [36, 48, 60, 72, 84], // C2 C3 C4 C5 C6
  };
  const list = midis[instrument ?? ""] ?? midis["acoustic-guitar"]!;
  return list
    .map((midi) => ({ hz: midiToHz(midi), label: noteLabel(midi) }))
    .filter((tick) => tick.hz >= range.minHz && tick.hz <= range.maxHz);
}

/** Horizontal position (0..1) of a frequency on the log axis. */
export function frequencyToX(hz: number, range: SpectrumRange): number {
  if (!(hz > 0)) {
    return 0;
  }
  const x = Math.log(hz / range.minHz) / Math.log(range.maxHz / range.minHz);
  return Math.max(0, Math.min(1, x));
}

/** Frequency at a horizontal position (0..1) on the log axis. */
export function xToFrequency(x: number, range: SpectrumRange): number {
  return range.minHz * (range.maxHz / range.minHz) ** x;
}

/** Centre frequency of an FFT bin. */
export function binToFrequency(bin: number, sampleRate: number, fftSize: number): number {
  return (bin * sampleRate) / fftSize;
}

export interface TargetLine {
  hz: number;
  harmonic: 1 | 2 | 3;
  /** Position on the axis, or null if outside the visible range. */
  x: number | null;
}

/** Target line at the string's frequency plus faint 2nd and 3rd harmonic lines. */
export function targetLines(targetHz: number | null, range: SpectrumRange): TargetLine[] {
  if (targetHz === null || !(targetHz > 0)) {
    return [];
  }
  return ([1, 2, 3] as const).map((harmonic) => {
    const hz = targetHz * harmonic;
    const inside = hz >= range.minHz && hz <= range.maxHz;
    return { hz, harmonic, x: inside ? frequencyToX(hz, range) : null };
  });
}

/**
 * Picks the spectrum peak nearest a frequency (usually the pitch the tuner
 * detected). Returns the bin index, or null if nothing stands out.
 * Uses parabolic interpolation later for a smoother position.
 */
export function pickPeakNear(
  db: ArrayLike<number>,
  sampleRate: number,
  fftSize: number,
  nearHz: number,
  toleranceCents = 120,
  floorDb = -Infinity,
): number | null {
  if (!(nearHz > 0) || db.length < 3) {
    return null;
  }
  const lowHz = nearHz * 2 ** (-toleranceCents / 1200);
  const highHz = nearHz * 2 ** (toleranceCents / 1200);
  const binHz = sampleRate / fftSize;
  const first = Math.max(1, Math.floor(lowHz / binHz));
  const last = Math.min(db.length - 2, Math.ceil(highHz / binHz));
  let best = -1;
  let bestValue = -Infinity;
  for (let i = first; i <= last; i++) {
    const value = db[i]!;
    if (value >= db[i - 1]! && value >= db[i + 1]! && value > bestValue) {
      best = i;
      bestValue = value;
    }
  }
  if (best < 0) {
    // No local maximum (for example a very low note spread over few bins):
    // fall back to the loudest bin in the window.
    for (let i = first; i <= last; i++) {
      if (db[i]! > bestValue) {
        best = i;
        bestValue = db[i]!;
      }
    }
  }
  if (best < 0 || bestValue < floorDb) {
    return null;
  }
  return best;
}

/** Sub-bin peak position by parabolic interpolation (in bins). */
export function interpolatePeakBin(db: ArrayLike<number>, bin: number): number {
  if (bin <= 0 || bin >= db.length - 1) {
    return bin;
  }
  const a = db[bin - 1]!;
  const b = db[bin]!;
  const c = db[bin + 1]!;
  const denom = a - 2 * b + c;
  if (!Number.isFinite(denom) || denom === 0) {
    return bin;
  }
  const offset = (0.5 * (a - c)) / denom;
  return Math.abs(offset) <= 1 ? bin + offset : bin;
}

/** Level (0..1) for drawing, relative to a floor and ceiling in dB. */
export function normaliseDb(value: number, floorDb: number, ceilDb: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const span = Math.max(1, ceilDb - floorDb);
  return Math.max(0, Math.min(1, (value - floorDb) / span));
}

/** Quiet level of the spectrum: the given percentile of the visible bins. */
export function percentile(values: number[], p: number): number {
  if (values.length === 0) {
    return -100;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.max(0, Math.min(sorted.length - 1, Math.round((sorted.length - 1) * p)));
  return sorted[index]!;
}

export type PeakTone = "idle" | "flat" | "sharp" | "in-tune";

export const PEAK_COLOURS: Record<PeakTone, string> = {
  idle: "#6b7785",
  flat: "#1d4ed8",
  sharp: "#c2410c",
  "in-tune": "#15803d",
};

export function peakTone(cents: number | null, inTune: boolean): PeakTone {
  if (cents === null) {
    return "idle";
  }
  if (inTune) {
    return "in-tune";
  }
  return cents < 0 ? "flat" : "sharp";
}

export function formatCentsLabel(cents: number): string {
  const rounded = Math.round(cents);
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  return `${sign}${Math.abs(rounded)} cents`;
}

export interface SpectrumState {
  /** Selected string target (string pages) or nearest note (chromatic). */
  targetHz: number | null;
  /** Pitch detected by the tuner, if a reading is showing. */
  detectedHz: number | null;
  cents: number | null;
  inTune: boolean;
  micOn: boolean;
}

export interface SpectrumTapSource {
  context: AudioContext;
  source: AudioNode;
}

const FFT_SIZE = 16384;
const FRAME_INTERVAL_MS = 1000 / 30;

export class SpectrumView {
  private analyser: AnalyserNode | null = null;
  private tappedSource: AudioNode | null = null;
  private data: Float32Array<ArrayBuffer> | null = null;
  private raf = 0;
  private lastFrame = 0;
  private floorDb = -100;
  private ceilDb = -40;
  private readonly canvas: HTMLCanvasElement;
  private readonly instrumentId: string | undefined;
  private readonly range: SpectrumRange;
  private readonly ticks: SpectrumTick[];
  private readonly getTap: () => SpectrumTapSource | null;
  private readonly getState: () => SpectrumState;
  private active = false;

  constructor(options: {
    canvas: HTMLCanvasElement;
    instrument: string | undefined;
    getTap: () => SpectrumTapSource | null;
    getState: () => SpectrumState;
  }) {
    this.canvas = options.canvas;
    this.instrumentId = options.instrument;
    this.range = spectrumRange(options.instrument);
    this.ticks = spectrumTicks(options.instrument, this.range);
    this.getTap = options.getTap;
    this.getState = options.getState;
  }

  /** Starts or stops the live loop. The loop only runs while active. */
  setActive(active: boolean): void {
    if (active === this.active) {
      if (!active) {
        this.draw();
      }
      return;
    }
    this.active = active;
    if (active) {
      this.lastFrame = 0;
      this.raf = requestAnimationFrame(this.loop);
    } else {
      this.stopLoop();
      this.disconnect();
      this.draw();
    }
  }

  redraw(): void {
    this.draw();
  }

  private stopLoop(): void {
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private disconnect(): void {
    if (this.analyser && this.tappedSource) {
      try {
        this.tappedSource.disconnect(this.analyser);
      } catch {
        // The source may already have been disconnected by the engine.
      }
    }
    this.analyser?.disconnect();
    this.analyser = null;
    this.tappedSource = null;
    this.data = null;
  }

  private ensureTap(): boolean {
    const tap = this.getTap();
    if (!tap) {
      this.disconnect();
      return false;
    }
    if (this.analyser && this.tappedSource === tap.source) {
      return true;
    }
    this.disconnect();
    try {
      const analyser = tap.context.createAnalyser();
      analyser.fftSize = FFT_SIZE;
      analyser.smoothingTimeConstant = 0.5;
      analyser.minDecibels = -120;
      analyser.maxDecibels = -10;
      tap.source.connect(analyser);
      this.analyser = analyser;
      this.tappedSource = tap.source;
      this.data = new Float32Array(analyser.frequencyBinCount);
      return true;
    } catch {
      this.disconnect();
      return false;
    }
  }

  private loop = (now: number): void => {
    if (!this.active) {
      return;
    }
    this.raf = requestAnimationFrame(this.loop);
    if (document.hidden || now - this.lastFrame < FRAME_INTERVAL_MS) {
      return;
    }
    this.lastFrame = now;
    this.draw();
  };

  private draw(): void {
    const canvas = this.canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssWidth = canvas.clientWidth || 360;
    const cssHeight = canvas.clientHeight || 96;
    if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const state = this.getState();
    const live = this.active && state.micOn && this.ensureTap();

    const labelSpace = 15;
    const topPad = 16; // room for the cents label
    const left = 4;
    const right = cssWidth - 4;
    const plotWidth = right - left;
    const bottom = cssHeight - labelSpace;
    const plotHeight = Math.max(10, bottom - topPad);
    const xOf = (x: number): number => left + x * plotWidth;

    // Background panel.
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#dfe5e2";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(0.5, 0.5, cssWidth - 1, cssHeight - 1, 10);
    ctx.fill();
    ctx.stroke();

    // Axis labels and faint grid lines.
    ctx.font = "10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (const tick of this.ticks) {
      const x = Math.round(xOf(frequencyToX(tick.hz, this.range))) + 0.5;
      ctx.strokeStyle = "#eef2f0";
      ctx.beginPath();
      ctx.moveTo(x, topPad - 4);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.fillStyle = "#8a95a1";
      ctx.fillText(tick.label, Math.max(12, Math.min(cssWidth - 12, x)), cssHeight - 4);
    }
    ctx.strokeStyle = "#dfe5e2";
    ctx.beginPath();
    ctx.moveTo(left, bottom + 0.5);
    ctx.lineTo(right, bottom + 0.5);
    ctx.stroke();

    // Target and harmonic lines.
    const lines = targetLines(state.targetHz, this.range);
    for (const line of lines) {
      if (line.x === null) {
        continue;
      }
      const x = Math.round(xOf(line.x)) + 0.5;
      if (line.harmonic === 1) {
        ctx.strokeStyle = "#047857";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = "#9fd3bb";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
      }
      ctx.beginPath();
      ctx.moveTo(x, topPad - 6);
      ctx.lineTo(x, bottom);
      ctx.stroke();
      ctx.setLineDash([]);
      if (line.harmonic === 1 && state.targetHz !== null) {
        ctx.fillStyle = "#047857";
        ctx.font = "600 10px system-ui, sans-serif";
        const label = "target";
        const width = ctx.measureText(label).width;
        const lx = x + 4 + width > cssWidth - 4 ? x - 4 - width : x + 4;
        ctx.textAlign = "left";
        ctx.fillText(label, lx, topPad - 6);
      }
    }

    // Spectrum curve.
    let peakX: number | null = null;
    let peakY = 0;
    if (live && this.analyser && this.data) {
      this.analyser.getFloatFrequencyData(this.data);
      const bins = this.data.length;
      const sampleRate = this.analyser.context.sampleRate;
      const fftSize = this.analyser.fftSize;

      const columns = Math.max(40, Math.round(plotWidth));
      const values = new Float32Array(columns);
      const visible: number[] = [];
      for (let c = 0; c < columns; c++) {
        const hz = xToFrequency((c + 0.5) / columns, this.range);
        const bin = hz / (sampleRate / fftSize);
        const i = Math.floor(bin);
        const frac = bin - i;
        const v0 = this.data[Math.min(bins - 1, i)]!;
        const v1 = this.data[Math.min(bins - 1, i + 1)]!;
        let value = v0 + (v1 - v0) * frac;
        // At high frequencies each column spans several bins: take the loudest.
        const nextHz = xToFrequency((c + 1.5) / columns, this.range);
        const nextBin = Math.floor(nextHz / (sampleRate / fftSize));
        for (let k = i + 2; k <= Math.min(bins - 1, nextBin); k++) {
          value = Math.max(value, this.data[k]!);
        }
        if (!Number.isFinite(value)) {
          value = -140;
        }
        values[c] = value;
        visible.push(value);
      }

      // Smooth across neighbouring columns.
      const blurred = new Float32Array(columns);
      for (let c = 0; c < columns; c++) {
        const a = values[Math.max(0, c - 1)]!;
        const b = values[c]!;
        const d = values[Math.min(columns - 1, c + 1)]!;
        blurred[c] = a * 0.25 + b * 0.5 + d * 0.25;
      }

      // Temporal smoothing of the scale, so the noise floor doesn't jump.
      const floor = percentile(visible, 0.3);
      const peak = Math.max(...visible);
      const targetFloor = Math.min(floor, peak - 12);
      const targetCeil = Math.max(peak + 3, targetFloor + 30);
      this.floorDb += (targetFloor - this.floorDb) * 0.15;
      this.ceilDb += (targetCeil - this.ceilDb) * 0.15;

      const ys = new Float32Array(columns);
      for (let c = 0; c < columns; c++) {
        ys[c] = normaliseDb(blurred[c]!, this.floorDb - 2, this.ceilDb);
      }

      const tone = peakTone(state.cents, state.inTune);
      const colour = state.cents === null ? "#047857" : PEAK_COLOURS[tone];

      ctx.beginPath();
      ctx.moveTo(xOf(0.5 / columns), bottom);
      for (let c = 0; c < columns; c++) {
        const x = xOf((c + 0.5) / columns);
        const y = bottom - ys[c]! * plotHeight;
        if (c === 0) {
          ctx.lineTo(x, y);
        } else {
          const px = xOf((c - 0.5) / columns);
          const py = bottom - ys[c - 1]! * plotHeight;
          ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
          if (c === columns - 1) {
            ctx.lineTo(x, y);
          }
        }
      }
      ctx.lineTo(xOf((columns - 0.5) / columns), bottom);
      ctx.closePath();
      ctx.fillStyle = state.cents === null ? "rgba(4, 120, 87, 0.12)" : hexToRgba(colour, 0.14);
      ctx.fill();

      ctx.beginPath();
      for (let c = 0; c < columns; c++) {
        const x = xOf((c + 0.5) / columns);
        const y = bottom - ys[c]! * plotHeight;
        if (c === 0) {
          ctx.moveTo(x, y);
        } else {
          const px = xOf((c - 0.5) / columns);
          const py = bottom - ys[c - 1]! * plotHeight;
          ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
          if (c === columns - 1) {
            ctx.lineTo(x, y);
          }
        }
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = "round";
      ctx.stroke();

      // Highlight the peak nearest the pitch the tuner detected.
      if (state.detectedHz !== null && state.cents !== null) {
        const bin = pickPeakNear(this.data, sampleRate, fftSize, state.detectedHz, 90, this.floorDb + 6);
        if (bin !== null) {
          const hz = binToFrequency(interpolatePeakBin(this.data, bin), sampleRate, fftSize);
          if (hz >= this.range.minHz && hz <= this.range.maxHz) {
            peakX = xOf(frequencyToX(hz, this.range));
            const level = normaliseDb(this.data[bin]!, this.floorDb - 2, this.ceilDb);
            peakY = bottom - level * plotHeight;
          }
        }
      }
    } else {
      ctx.fillStyle = "#8a95a1";
      ctx.font = "12px system-ui, sans-serif";
      ctx.textAlign = "center";
      const message = state.micOn
        ? "Listening…"
        : this.instrumentId === "chromatic"
          ? "Tap Start to see the live spectrum"
          : "Select a string to see the live spectrum";
      ctx.fillText(message, cssWidth / 2, topPad + plotHeight / 2 + 4);
    }

    if (peakX !== null) {
      const tone = peakTone(state.cents, state.inTune);
      ctx.fillStyle = PEAK_COLOURS[tone];
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(peakX, peakY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cents readout, top left, so the user still knows tighten or loosen.
    if (state.cents !== null) {
      const tone = peakTone(state.cents, state.inTune);
      ctx.fillStyle = PEAK_COLOURS[tone];
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(formatCentsLabel(state.cents), 8, 12);
    }
  }
}

function hexToRgba(hex: string, alpha: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
