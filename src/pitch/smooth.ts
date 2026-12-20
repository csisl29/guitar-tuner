export class PitchSmoother {
  private readonly frequencies: number[] = [];
  private readonly windowSize: number;
  private smoothedCents: number | null = null;
  private lastHeardAt = 0;
  private lastMatchIndex: number | null = null;

  constructor(windowSize = 5) {
    this.windowSize = windowSize;
  }

  reset(): void {
    this.frequencies.length = 0;
    this.smoothedCents = null;
    this.lastHeardAt = 0;
    this.lastMatchIndex = null;
  }

  pushFrequency(frequency: number): number {
    this.frequencies.push(frequency);
    if (this.frequencies.length > this.windowSize) {
      this.frequencies.shift();
    }
    return median(this.frequencies);
  }

  /**
   * Ease the needle toward the latest cents reading.
   * Larger jumps follow faster so a new pluck still feels immediate.
   */
  smoothCents(cents: number, matchIndex: number, now: number): number {
    if (this.lastMatchIndex !== matchIndex || this.smoothedCents === null) {
      this.smoothedCents = cents;
      this.lastMatchIndex = matchIndex;
      this.lastHeardAt = now;
      return cents;
    }

    const delta = cents - this.smoothedCents;
    const alpha = Math.abs(delta) > 18 ? 0.38 : 0.16;
    this.smoothedCents += delta * alpha;
    this.lastHeardAt = now;
    return this.smoothedCents;
  }

  holdCents(now: number, holdMs = 420): number | null {
    if (this.smoothedCents === null) {
      return null;
    }
    if (now - this.lastHeardAt > holdMs) {
      this.smoothedCents *= 0.82;
      if (Math.abs(this.smoothedCents) < 0.4) {
        this.reset();
        return null;
      }
    }
    return this.smoothedCents;
  }

  get activeIndex(): number | null {
    return this.lastMatchIndex;
  }
}

export class NoiseGate {
  private floor = 0.004;

  reset(): void {
    this.floor = 0.004;
  }

  /**
   * Adaptive RMS gate. Quiet-room hiss stays closed; a plucked string opens it.
   */
  isOpen(rms: number, clarity: number): boolean {
    const openThreshold = Math.max(0.012, this.floor * 3.4);
    const closeThreshold = Math.max(0.008, this.floor * 2.2);

    if (rms < closeThreshold || clarity < 0.72) {
      this.floor = this.floor * 0.95 + rms * 0.05;
      return false;
    }

    if (rms < openThreshold && clarity < 0.86) {
      this.floor = this.floor * 0.97 + rms * 0.03;
      return false;
    }

    return true;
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
