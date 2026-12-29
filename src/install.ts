/**
 * Homepage "Install app" button.
 * - Android / desktop Chromium: shown once the browser says the app can be installed,
 *   and tapping it opens the browser's own install prompt.
 * - iPhone / iPad: shown always (unless already installed), and tapping it opens
 *   simple Add to Home Screen steps, since iOS has no install prompt.
 * - Hidden when the tuner is already running as an installed app.
 */

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function isIosDevice(nav: { userAgent: string; platform?: string; maxTouchPoints?: number }): boolean {
  if (/iPhone|iPad|iPod/i.test(nav.userAgent)) {
    return true;
  }
  // iPadOS 13+ asks for desktop sites and reports itself as a Mac.
  return nav.platform === "MacIntel" && (nav.maxTouchPoints ?? 0) > 1;
}

export function isStandaloneDisplay(
  win: { matchMedia?: (query: string) => { matches: boolean }; navigator: { standalone?: boolean } },
): boolean {
  const standalone = win.matchMedia?.("(display-mode: standalone)").matches ?? false;
  const fullscreen = win.matchMedia?.("(display-mode: fullscreen)").matches ?? false;
  const minimal = win.matchMedia?.("(display-mode: minimal-ui)").matches ?? false;
  return standalone || fullscreen || minimal || win.navigator.standalone === true;
}

export function setupInstallButton(): void {
  const wrap = document.querySelector<HTMLElement>("#install-wrap");
  const button = document.querySelector<HTMLButtonElement>("#install-btn");
  const label = document.querySelector<HTMLElement>("#install-label");
  const sheet = document.querySelector<HTMLElement>("#install-sheet");
  const close = document.querySelector<HTMLButtonElement>("#install-close");
  if (!wrap || !button || !sheet || !close) {
    return;
  }

  if (isStandaloneDisplay(window as unknown as Parameters<typeof isStandaloneDisplay>[0])) {
    return;
  }

  const ios = isIosDevice(navigator);
  let deferredPrompt: BeforeInstallPromptEvent | null = null;

  const openSheet = () => {
    sheet.hidden = false;
    document.body.classList.add("sheet-open");
    close.focus();
  };
  const closeSheet = () => {
    sheet.hidden = true;
    document.body.classList.remove("sheet-open");
    button.focus();
  };

  if (ios) {
    if (label) {
      label.textContent = "Add to Home Screen";
    }
    wrap.hidden = false;
    button.addEventListener("click", openSheet);
  } else {
    button.removeAttribute("aria-haspopup");
    button.removeAttribute("aria-controls");
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event as BeforeInstallPromptEvent;
      wrap.hidden = false;
    });
    button.addEventListener("click", () => {
      const promptEvent = deferredPrompt;
      if (!promptEvent) {
        return;
      }
      deferredPrompt = null;
      wrap.hidden = true;
      void promptEvent.prompt();
    });
  }

  window.addEventListener("appinstalled", () => {
    wrap.hidden = true;
    deferredPrompt = null;
  });

  close.addEventListener("click", closeSheet);
  sheet.addEventListener("click", (event) => {
    if (event.target === sheet) {
      closeSheet();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !sheet.hidden) {
      closeSheet();
    }
  });
}
