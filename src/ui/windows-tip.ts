/**
 * Contextual tips for desktop browsers whose operating-system microphone
 * processing can mute a ringing note or pull the level down:
 * - Windows: "Audio Enhancements" (driver noise suppression, voice clarity).
 * - Mac: the Control Center "Mic Mode" set to Voice Isolation.
 * No web page can switch those off, so the tip explains the manual fix only
 * when it looks like it is needed.
 */

/** Show the "no note heard" tip after this long listening without a locked note. */
export const WINDOWS_TIP_DELAY_MS = 4500;
/** Consecutive locked readings that count as a steady lock and hide the tip. */
export const STEADY_LOCK_READINGS = 6;

export interface NavigatorHints {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentData?: { platform?: string; mobile?: boolean };
}

/** True for Windows desktop browsers, not Windows phones or other platforms. */
export function isWindowsDesktop(nav: NavigatorHints): boolean {
  const ua = nav.userAgent ?? "";
  if (/windows phone|iemobile/i.test(ua)) {
    return false;
  }
  const hinted = nav.userAgentData?.platform;
  const isWindows = hinted
    ? /^windows$/i.test(hinted)
    : /windows nt/i.test(ua) || /^win/i.test(nav.platform ?? "");
  if (!isWindows) {
    return false;
  }
  if (nav.userAgentData?.mobile === true) {
    return false;
  }
  // A Windows tablet in desktop mode is still a desktop browser; Android/iOS never match Windows.
  return !/android|iphone|ipad|ipod/i.test(ua);
}

/** True for macOS desktop browsers, not iPhone, iPod or iPad (including iPadOS desktop mode). */
export function isMacDesktop(nav: NavigatorHints): boolean {
  const ua = nav.userAgent ?? "";
  if (/iphone|ipad|ipod|android|windows/i.test(ua)) {
    return false;
  }
  // iPadOS 13+ asks for desktop sites and reports itself as a Mac, but has a touch screen.
  if ((nav.maxTouchPoints ?? 0) > 1) {
    return false;
  }
  const hinted = nav.userAgentData?.platform;
  if (hinted) {
    return /^mac/i.test(hinted) && nav.userAgentData?.mobile !== true;
  }
  return /macintosh|mac os x/i.test(ua) || /^mac/i.test(nav.platform ?? "");
}

export type TipPlatform = "windows" | "mac" | null;

/** Which desktop tip applies to this browser, if any. */
export function tipPlatformFor(nav: NavigatorHints): TipPlatform {
  if (isWindowsDesktop(nav)) {
    return "windows";
  }
  if (isMacDesktop(nav)) {
    return "mac";
  }
  return null;
}

export type WindowsTipReason = "processing" | "no-note";

export interface WindowsTipInput {
  listening: boolean;
  /** Whether the current reading shows a locked note. */
  locked: boolean;
  now: number;
}

export interface TipTrackerOptions {
  /** Consecutive locked readings that count as a steady lock (default 6). */
  steadyLockReadings?: number;
  /**
   * Whether "the browser is still filtering the microphone" shows the tip
   * straight away. Windows only; the Mac tip waits for the no-note trigger.
   */
  showProcessingTip?: boolean;
}

/**
 * Pure decision logic for the tip. Feed it every tuner reading while listening.
 */
export class WindowsTipTracker {
  private readonly enabled: boolean;
  private readonly steadyLockReadings: number;
  private readonly showProcessingTip: boolean;
  private listening = false;
  private startedAt = 0;
  private processingEnabled = false;
  private dismissed = false;
  private consecutiveLocks = 0;
  private steadyLock = false;

  constructor(enabled: boolean, options: TipTrackerOptions = {}) {
    this.enabled = enabled;
    this.steadyLockReadings = options.steadyLockReadings ?? STEADY_LOCK_READINGS;
    this.showProcessingTip = options.showProcessingTip ?? true;
  }

  get isEnabled(): boolean {
    return this.enabled;
  }

  start(now: number, processingEnabled: boolean): void {
    this.listening = true;
    this.startedAt = now;
    this.processingEnabled = processingEnabled;
    this.consecutiveLocks = 0;
    this.steadyLock = false;
  }

  stop(): void {
    this.listening = false;
    this.consecutiveLocks = 0;
  }

  dismiss(): void {
    this.dismissed = true;
  }

  observe(input: WindowsTipInput): WindowsTipReason | null {
    if (input.locked) {
      this.consecutiveLocks += 1;
      if (this.consecutiveLocks >= this.steadyLockReadings) {
        this.steadyLock = true;
      }
    } else {
      this.consecutiveLocks = 0;
    }

    if (!this.enabled || !this.listening || !input.listening || this.dismissed || this.steadyLock) {
      return null;
    }
    if (this.showProcessingTip && this.processingEnabled) {
      return "processing";
    }
    if (input.now - this.startedAt >= WINDOWS_TIP_DELAY_MS) {
      return "no-note";
    }
    return null;
  }
}

const TIP_TEXT: Record<"windows" | "mac", Record<WindowsTipReason, string>> = {
  windows: {
    processing:
      "Your browser is still filtering the microphone, so notes may not register well. On Windows, turn off Audio Enhancements in Sound settings, or play closer to the mic.",
    "no-note":
      "Not picking up notes well? On Windows, turn off Audio Enhancements in Sound settings, or play closer to the mic.",
  },
  mac: {
    processing:
      "Not picking up notes? On a Mac, open Control Center, click Mic Mode and choose Standard, or play closer to the mic.",
    "no-note":
      "Not picking up notes? On a Mac, open Control Center, click Mic Mode and choose Standard, or play closer to the mic.",
  },
};

export interface WindowsTipView {
  /** Call after the microphone starts. */
  started(processingEnabled: boolean): void;
  /** Call for every tuner reading. */
  reading(listening: boolean, locked: boolean): void;
  /** Call when listening stops. */
  stopped(): void;
}

export interface PlatformTipOptions {
  /**
   * "tuner": a locked note is reported many times a second, so 6 in a row count as steady.
   * "chords": each analysed strum is reported once, so one strum with notes heard counts as steady.
   */
  mode?: "tuner" | "chords";
}

/** Creates the inline tip under the error line and wires it to a tracker. */
export function createWindowsTip(
  anchor: HTMLElement,
  nav: NavigatorHints = navigator as NavigatorHints,
  options: PlatformTipOptions = {},
): WindowsTipView {
  const platform = tipPlatformFor(nav);
  const tracker = new WindowsTipTracker(platform !== null, {
    steadyLockReadings: options.mode === "chords" ? 1 : STEADY_LOCK_READINGS,
    showProcessingTip: platform === "windows",
  });
  if (!tracker.isEnabled || platform === null) {
    return { started() {}, reading() {}, stopped() {} };
  }

  const tip = document.createElement("aside");
  tip.className = "windows-tip";
  tip.dataset.platform = platform;
  tip.setAttribute("role", "status");
  tip.hidden = true;

  const text = document.createElement("p");
  text.className = "windows-tip-text";

  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "windows-tip-dismiss";
  dismiss.setAttribute("aria-label", "Dismiss tip");
  dismiss.textContent = "×";

  tip.append(text, dismiss);
  anchor.insertAdjacentElement("afterend", tip);

  let listening = false;
  let shownReason: WindowsTipReason | null = null;

  const render = (reason: WindowsTipReason | null): void => {
    if (reason === null) {
      tip.hidden = true;
      shownReason = null;
      return;
    }
    if (reason !== shownReason) {
      text.textContent = TIP_TEXT[platform][reason];
      shownReason = reason;
    }
    tip.hidden = false;
  };

  dismiss.addEventListener("click", () => {
    tracker.dismiss();
    render(null);
  });

  return {
    started(processingEnabled: boolean): void {
      listening = true;
      tracker.start(performance.now(), processingEnabled);
      render(tracker.observe({ listening: true, locked: false, now: performance.now() }));
    },
    reading(isListening: boolean, locked: boolean): void {
      if (!listening) {
        return;
      }
      render(tracker.observe({ listening: isListening, locked, now: performance.now() }));
    },
    stopped(): void {
      listening = false;
      tracker.stop();
      render(null);
    },
  };
}
