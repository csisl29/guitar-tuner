export class ScreenWakeLock {
  private sentinel: WakeLockSentinel | null = null;
  private wanted = false;

  async request(): Promise<void> {
    this.wanted = true;
    if (!("wakeLock" in navigator)) {
      return;
    }
    try {
      this.sentinel = await navigator.wakeLock.request("screen");
      this.sentinel.addEventListener("release", () => {
        this.sentinel = null;
      });
    } catch {
      this.sentinel = null;
    }
  }

  async release(): Promise<void> {
    this.wanted = false;
    if (this.sentinel) {
      try {
        await this.sentinel.release();
      } catch {
        // Already released by the browser.
      }
      this.sentinel = null;
    }
  }

  async reacquireIfNeeded(): Promise<void> {
    if (this.wanted && document.visibilityState === "visible" && !this.sentinel) {
      await this.request();
    }
  }
}
