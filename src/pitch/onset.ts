export const ONSET_SETTLE_MS = 120;
export const ONSET_RMS_RATIO = 1.45;
export const ONSET_RMS_MIN = 0.006;

/**
 * Detects a new pluck from an RMS jump, then ignores display frames for
 * ONSET_SETTLE_MS so the initial string-stretch spike does not flash sharp.
 * Further RMS wobble during that window does not restart the settle timer.
 */
export class OnsetSettler {
  private settleUntil = 0;

  reset(): void {
    this.settleUntil = 0;
  }

  observe(rms: number, lastRms: number, now: number): boolean {
    if (this.isSettling(now)) {
      return false;
    }
    if (rms >= ONSET_RMS_MIN && rms > lastRms * ONSET_RMS_RATIO) {
      this.settleUntil = now + ONSET_SETTLE_MS;
      return true;
    }
    return false;
  }

  isSettling(now: number): boolean {
    return now < this.settleUntil;
  }
}
