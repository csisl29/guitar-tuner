/**
 * Display switch: needle-and-dial (default) or resonance (live spectrum).
 * The choice is remembered in localStorage on this device only.
 */

export type DisplayMode = "dial" | "resonance";

export const DISPLAY_MODE_STORAGE_KEY = "adfreetuner-display-mode";

export function parseDisplayMode(value: string | null | undefined): DisplayMode {
  return value === "resonance" ? "resonance" : "dial";
}

export function readDisplayMode(): DisplayMode {
  try {
    return parseDisplayMode(localStorage.getItem(DISPLAY_MODE_STORAGE_KEY));
  } catch {
    return "dial";
  }
}

function saveDisplayMode(mode: DisplayMode): void {
  try {
    localStorage.setItem(DISPLAY_MODE_STORAGE_KEY, mode);
  } catch {
    // Storage can be unavailable (private mode); the choice just won't be remembered.
  }
}

let current: DisplayMode = readDisplayMode();
const listeners = new Set<(mode: DisplayMode) => void>();

export function getDisplayMode(): DisplayMode {
  return current;
}

export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Wires up the segmented switch in the page, if it has one. */
export function setupDisplayToggle(onChange?: () => void): void {
  const group = document.querySelector<HTMLElement>("#display-toggle");
  if (onChange) {
    listeners.add(onChange);
  }
  if (!group) {
    return;
  }
  const buttons = [...group.querySelectorAll<HTMLButtonElement>("[data-display]")];

  const paint = (): void => {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", button.dataset.display === current ? "true" : "false");
    }
    document.documentElement.dataset.display = current;
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const next = parseDisplayMode(button.dataset.display);
      if (next === current) {
        return;
      }
      current = next;
      saveDisplayMode(next);
      paint();
      for (const listener of listeners) {
        listener(current);
      }
    });
  }

  // Keep other open tabs in step.
  window.addEventListener("storage", (event) => {
    if (event.key !== DISPLAY_MODE_STORAGE_KEY) {
      return;
    }
    current = parseDisplayMode(event.newValue);
    paint();
    for (const listener of listeners) {
      listener(current);
    }
  });

  paint();
}
