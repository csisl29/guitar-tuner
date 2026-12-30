/**
 * Share link at the bottom of every page.
 * Opens the device's share sheet, or copies the link when sharing isn't available.
 */

export const SHARE_TITLE = "Ad-Free Guitar & Ukulele Tuner";
export const SHARE_TEXT = "Free tuner with zero ads and no sign-ups";
export const SHARE_CONFIRMATION_MS = 2000;

const PRODUCTION_ORIGIN = "https://adfreetuner.com";

export type ShareResult = "shared" | "cancelled" | "copied" | "manual";

export interface ShareNavigator {
  share?: (data: ShareData) => Promise<void>;
  clipboard?: {
    writeText?: (text: string) => Promise<void>;
  };
}

/** The current page's public address, even when opened on /dev/ or with a query string. */
export function canonicalShareUrl(doc: Document = document): string {
  const href = doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.getAttribute("href");
  // Every page declares its canonical production address.
  const url = new URL(href ?? "/", PRODUCTION_ORIGIN + "/");
  return PRODUCTION_ORIGIN + url.pathname;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name: unknown }).name === "AbortError"
  );
}

/** navigator.share is called before the first await, so the browser still sees the user's tap. */
export async function sharePage(
  url: string,
  nav: ShareNavigator = navigator,
): Promise<ShareResult> {
  try {
    if (typeof nav.share === "function") {
      await nav.share({ title: SHARE_TITLE, text: SHARE_TEXT, url });
      return "shared";
    }
  } catch (error) {
    if (isAbortError(error)) {
      return "cancelled";
    }
    // Sharing failed for another reason: try copying the link instead.
  }

  try {
    const clipboard = nav.clipboard;
    if (!clipboard || typeof clipboard.writeText !== "function") {
      return "manual";
    }
    await clipboard.writeText(url);
    return "copied";
  } catch {
    return "manual";
  }
}

export function setupShare(
  doc: Document = document,
  nav: ShareNavigator = navigator,
): void {
  const line = doc.querySelector<HTMLElement>(".home-links");
  const button = line?.querySelector<HTMLButtonElement>(".share-link");
  if (!line || !button) {
    return;
  }

  // Keep the live region on the page from the start so screen readers notice changes.
  const status = doc.createElement("span");
  status.className = "share-status";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.setAttribute("aria-atomic", "true");
  line.append(status);

  let timer: ReturnType<typeof setTimeout> | undefined;
  let manual: HTMLDivElement | undefined;
  let busy = false;

  const clearFeedback = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    status.textContent = "";
    status.className = "share-status";
    manual?.remove();
    manual = undefined;
  };

  const showManual = (url: string): void => {
    const panel = doc.createElement("div");
    panel.className = "share-manual";

    const label = doc.createElement("label");
    label.htmlFor = "share-manual-url";
    label.textContent = "Couldn't copy automatically. Copy this link:";

    const input = doc.createElement("input");
    input.id = "share-manual-url";
    input.type = "text";
    input.readOnly = true;
    input.value = url;

    const close = doc.createElement("button");
    close.type = "button";
    close.className = "share-manual-close";
    close.textContent = "Close";

    const dismiss = (): void => {
      clearFeedback();
      button.focus();
    };
    close.addEventListener("click", dismiss);
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        dismiss();
      }
    });
    input.addEventListener("click", () => input.select());

    panel.append(label, input, close);
    // A <p> can't contain a <div>, so put the panel right after the line.
    line.after(panel);
    manual = panel;
    status.className = "share-status share-status-hidden";
    status.textContent = "Couldn't copy the link. Copy it from the text field.";
    input.focus({ preventScroll: true });
    input.select();
    panel.scrollIntoView({ block: "nearest" });
  };

  button.addEventListener("click", async () => {
    if (busy) {
      return;
    }
    busy = true;
    clearFeedback();
    try {
      const url = canonicalShareUrl(doc);
      const result = await sharePage(url, nav);
      if (result === "copied") {
        status.textContent = "Link copied";
        timer = setTimeout(() => {
          status.textContent = "";
          timer = undefined;
        }, SHARE_CONFIRMATION_MS);
      } else if (result === "manual") {
        showManual(url);
      }
    } finally {
      busy = false;
    }
  });
}
