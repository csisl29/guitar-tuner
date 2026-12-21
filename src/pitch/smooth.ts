export const HOLD_MS = 2000;
export const MEDIAN_WINDOW = 3;

export class PitchSmoother {
  private readonly frequencies: number[] = [];
  private readonly windowSize: number;
  private smoothedCents: number | null = null;
  private lastHeardAt = 0;
  private lastMatchIndex: number | null = null;

  constructor(windowSize = MEDIAN_WINDOW) {
    this.windowSize = windowSize;
  }

  reset(): void {
    this.frequencies.length = 0;
    this.smoothedCents = null;
    this.lastHeardAt = 0;
    this.lastMatchIndex = null;
  }

  /** Drop the median history so a new pluck is not averaged with the last decay. */
  noteOnset(): void {
    this.frequencies.length = 0;
  }

  pushFrequency(frequency: number): number {
    this.frequencies.push(frequency);
    if (this.frequencies.length > this.windowSize) {
      this.frequencies.shift();
    }
    return median(this.frequencies);
  }

  /**
   * Follow the latest cents reading quickly enough to turn a peg against,
   * while still damping tiny frame-to-frame jitter.
   */
  smoothCents(cents: number, matchIndex: number, now: number): number {
    if (this.lastMatchIndex !== matchIndex || this.smoothedCents === null) {
      this.smoothedCents = cents;
      this.lastMatchIndex = matchIndex;
      this.lastHeardAt = now;
      return cents;
    }

    const delta = cents - this.smoothedCents;
    const alpha = Math.abs(delta) > 12 ? 0.78 : 0.48;
    this.smoothedCents += delta * alpha;
    this.lastHeardAt = now;
    return this.smoothedCents;
  }

  /**
   * Keep the last confident reading on screen after the pluck decays.
   * After the hold window, drop straight to idle instead of sliding toward 0¢.
   */
  holdCents(now: number, holdMs = HOLD_MS): number | null {
    if (this.smoothedCents === null) {
      return null;
    }
    if (now - this.lastHeardAt > holdMs) {
      this.reset();
      return null;
    }
    return this.smoothedCents;
  }

  get activeIndex(): number | null {
    return this.lastMatchIndex;
  }
}

export class NoiseGate {
  private floor = 0.003;
  private open = false;
  private readonly floorCeiling = 0.012;

  reset(): void {
    this.floor = 0.003;
    this.open = false;
  }

  /**
   * Adaptive RMS gate with hysteresis. A plucked string opens it quickly;
   * the decaying tail of an acoustic/classical note can stay open long enough
   * to refresh the held reading.
   */
  isOpen(rms: number, clarity: number): boolean {
    const openRms = Math.max(0.004, this.floor * 1.8);
    const closeRms = Math.max(0.003, this.floor * 1.25);
    const openClarity = 0.72;
    const closeClarity = 0.62;

    if (this.open) {
      if (rms < closeRms || clarity < closeClarity) {
        this.open = false;
        this.updateFloorFromAmbient(rms, openRms);
        return false;
      }
      return true;
    }

    if (rms < openRms || clarity < openClarity) {
      this.updateFloorFromAmbient(rms, openRms);
      return false;
    }

    this.open = true;
    return true;
  }

  /** Learn the noise floor only from quiet ambient audio, never from a loud attack. */
  private updateFloorFromAmbient(rms: number, openRms: number): void {
    if (rms >= openRms) {
      return;
    }
    this.floor = Math.min(this.floorCeiling, this.floor * 0.95 + rms * 0.05);
  }
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2;
  }
  return sorted[mid]!;
}
