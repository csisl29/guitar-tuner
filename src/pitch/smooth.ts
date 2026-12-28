export const HOLD_MS = 2000;
export const MEDIAN_WINDOW = 7;
export const CENTS_SMOOTH_ALPHA = 0.48;
export const OUTLIER_JUMP_CENTS = 25;
export const OUTLIER_AGREE_CENTS = 20;
export const OUTLIER_CONFIRM_FRAMES = 4;

export class PitchSmoother {
  private readonly frequencies: number[] = [];
  private readonly windowSize: number;
  private smoothedCents: number | null = null;
  private lastHeardAt = 0;
  private lastMatchIndex: number | null = null;
  private readonly outlierCandidates: number[] = [];

  constructor(windowSize = MEDIAN_WINDOW) {
    this.windowSize = windowSize;
  }

  reset(): void {
    this.frequencies.length = 0;
    this.smoothedCents = null;
    this.lastHeardAt = 0;
    this.lastMatchIndex = null;
    this.outlierCandidates.length = 0;
  }

  /** Drop the median history so a new pluck is not averaged with the last decay. */
  noteOnset(): void {
    this.frequencies.length = 0;
    this.outlierCandidates.length = 0;
  }

  pushFrequency(frequency: number): number {
    this.frequencies.push(frequency);
    if (this.frequencies.length > this.windowSize) {
      this.frequencies.shift();
    }
    return median(this.frequencies);
  }

  /**
   * Follow the latest cents reading with steady damping. Large jumps are
   * treated as candidates until several consecutive frames agree, so a
   * single glitch cannot flip the readout to the opposite side.
   */
  smoothCents(cents: number, matchIndex: number, now: number): number {
    if (this.lastMatchIndex !== matchIndex || this.smoothedCents === null) {
      this.smoothedCents = cents;
      this.lastMatchIndex = matchIndex;
      this.lastHeardAt = now;
      this.outlierCandidates.length = 0;
      return cents;
    }

    this.lastHeardAt = now;
    if (Math.abs(cents - this.smoothedCents) > OUTLIER_JUMP_CENTS) {
      return this.considerOutlier(cents);
    }

    this.outlierCandidates.length = 0;
    const delta = cents - this.smoothedCents;
    this.smoothedCents += delta * CENTS_SMOOTH_ALPHA;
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

  private considerOutlier(cents: number): number {
    if (
      this.outlierCandidates.length > 0 &&
      Math.abs(cents - median(this.outlierCandidates)) > OUTLIER_AGREE_CENTS
    ) {
      this.outlierCandidates.length = 0;
    }

    this.outlierCandidates.push(cents);
    if (this.outlierCandidates.length < OUTLIER_CONFIRM_FRAMES) {
      return this.smoothedCents!;
    }

    const spread =
      Math.max(...this.outlierCandidates) - Math.min(...this.outlierCandidates);
    if (spread > OUTLIER_AGREE_CENTS) {
      const latest = this.outlierCandidates[this.outlierCandidates.length - 1]!;
      this.outlierCandidates.length = 0;
      this.outlierCandidates.push(latest);
      return this.smoothedCents!;
    }

    this.smoothedCents = median(this.outlierCandidates);
    this.outlierCandidates.length = 0;
    return this.smoothedCents;
  }
}

/** Minimum clarity for the quieter-pluck path through the noise gate. */
export const QUIET_PLUCK_CLARITY = 0.9;
/** Absolute RMS floor for the quieter-pluck path, above typical mic hiss. */
export const QUIET_PLUCK_MIN_RMS = 0.0014;

export class NoiseGate {
  private floor = 0.0016;
  private open = false;
  private readonly floorCeiling = 0.012;

  reset(): void {
    this.floor = 0.0016;
    this.open = false;
  }

  /**
   * Adaptive RMS gate with hysteresis. A plucked string opens it quickly;
   * the decaying tail of an acoustic/classical note can stay open long enough
   * to refresh the held reading.
   */
  isOpen(rms: number, clarity: number): boolean {
    const openRms = Math.max(0.0025, this.floor * 1.6);
    const closeRms = Math.max(0.0018, this.floor * 1.2);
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
      if (this.isQuietClearPluck(rms, clarity, openRms)) {
        this.open = true;
        return true;
      }
      this.updateFloorFromAmbient(rms, openRms);
      return false;
    }

    this.open = true;
    return true;
  }

  /**
   * Lets a quieter but very clear pluck through, such as a desktop microphone
   * whose level was pulled down by OS audio enhancements. The frame must be
   * clearly above the learned ambient floor, so steady hiss still stays closed.
   */
  private isQuietClearPluck(rms: number, clarity: number, openRms: number): boolean {
    if (clarity < QUIET_PLUCK_CLARITY || rms < QUIET_PLUCK_MIN_RMS) {
      return false;
    }
    const quietOpenRms = Math.min(openRms, Math.max(QUIET_PLUCK_MIN_RMS, this.floor * 1.35));
    return rms >= quietOpenRms;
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
