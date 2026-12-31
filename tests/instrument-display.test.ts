import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  drawGauge: vi.fn(),
  spectrumCreated: vi.fn(),
  spectrumActive: vi.fn(),
  spectrumRedraw: vi.fn(),
}));

vi.mock("../src/style.css", () => ({}));
vi.mock("../src/audio/engine", () => ({
  TunerEngine: class {
    isRunning = false;
    async start() { this.isRunning = true; }
    stop() { this.isRunning = false; }
    setInstrument() {}
    setA4() {}
    setLockedIndex() {}
    getSpectrumTap() { return null; }
    get micProcessingState() { return { processingEnabled: false }; }
    get activeDeviceId() { return undefined; }
  },
}));
vi.mock("../src/ui/gauge", () => ({ drawGauge: state.drawGauge }));
vi.mock("../src/ui/spectrum", () => {
  return {
    SpectrumView: class {
      constructor() { state.spectrumCreated(); }
      setActive(active: boolean) { state.spectrumActive(active); }
      redraw() { state.spectrumRedraw(); }
    },
  };
});
vi.mock("../src/ui/headstock", () => ({
  renderHeadstock() {},
  setupGuitarHeadstockSwitch() {},
  updateHeadstock() {},
}));
vi.mock("../src/ui/windows-tip", () => ({
  createWindowsTip: () => ({
    started() {},
    stopped() {},
    reading() {},
  }),
}));
vi.mock("../src/pwa", () => ({ registerAppWorker() {} }));
vi.mock("../src/ui/share", () => ({ setupShare() {} }));

type Listener = (event?: unknown) => void;

class FakeElement {
  hidden = false;
  textContent = "";
  value = "";
  dataset: Record<string, string> = {};
  attributes: Record<string, string> = {};
  listeners = new Map<string, Listener[]>();
  children: FakeElement[] = [];
  classList = { add() {}, remove() {}, toggle() {} };

  addEventListener(name: string, listener: Listener): void {
    this.listeners.set(name, [...(this.listeners.get(name) ?? []), listener]);
  }
  dispatch(name: string, event?: unknown): void {
    for (const listener of this.listeners.get(name) ?? []) listener(event);
  }
  setAttribute(name: string, value: string): void { this.attributes[name] = value; }
  querySelectorAll(): FakeElement[] { return this.children; }
  replaceChildren(...children: FakeElement[]): void { this.children = children; }
}

const KEY = "adfreetuner-display-mode";
let stored: Map<string, string>;
let elements: Map<string, FakeElement>;
let documentElement: FakeElement;
let win: FakeElement;
let stringButton: FakeElement;
let frames: (() => void)[];

function element(selector: string): FakeElement {
  let found = elements.get(selector);
  if (!found) {
    found = new FakeElement();
    elements.set(selector, found);
  }
  return found;
}

function setup(instrument: string): void {
  for (const [name, value] of Object.entries({
    document: Object.assign(new FakeElement(), {
      body: { dataset: { instrument } },
      documentElement,
      querySelector: (selector: string) =>
        selector === "#display-toggle" && instrument !== "chromatic" ? null : element(selector),
      querySelectorAll: (selector: string) => selector === ".string-btn" ? [stringButton] : [],
    }),
    window: win,
    navigator: {},
    localStorage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => { stored.set(key, value); },
      removeItem: (key: string) => { stored.delete(key); },
    },
    requestAnimationFrame: (callback: () => void) => frames.push(callback),
  })) {
    vi.stubGlobal(name, value);
  }
}

async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
  for (const frame of frames.splice(0)) frame();
}

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  stored = new Map([[KEY, "resonance"]]);
  elements = new Map();
  documentElement = new FakeElement();
  win = new FakeElement();
  stringButton = new FakeElement();
  stringButton.dataset.index = "0";
  frames = [];
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("display preference on tuner pages", () => {
  it.each(["acoustic-guitar", "ukulele", "baritone-ukulele", "guitalele"])(
    "draws only the dial on %s when resonance was saved",
    async (instrument) => {
      setup(instrument);
      await import("../src/main");
      expect(state.drawGauge).toHaveBeenCalled();
      const initial = state.drawGauge.mock.calls.length;

      stringButton.dispatch("click");
      await flush();
      win.dispatch("storage", { key: KEY, newValue: "resonance" });
      win.dispatch("resize");
      await flush();

      expect(element("#error").textContent).toBe("");
      expect(state.drawGauge.mock.calls.length).toBeGreaterThan(initial);
      expect(state.spectrumCreated).not.toHaveBeenCalled();
      expect(state.spectrumRedraw).not.toHaveBeenCalled();
      expect(documentElement.dataset.display).toBeUndefined();
      expect(stored.get(KEY)).toBe("resonance");

      element("#stop-btn").dispatch("click");
      await flush();
      expect(state.spectrumCreated).not.toHaveBeenCalled();
    },
  );

  it("keeps the saved resonance view on the chromatic tuner and lets the user switch", async () => {
    setup("chromatic");
    const dial = new FakeElement();
    const resonance = new FakeElement();
    dial.dataset.display = "dial";
    resonance.dataset.display = "resonance";
    element("#display-toggle").children = [dial, resonance];

    await import("../src/chromatic");
    expect(state.spectrumCreated).toHaveBeenCalledTimes(1);
    expect(documentElement.dataset.display).toBe("resonance");
    expect(resonance.attributes["aria-pressed"]).toBe("true");
    expect(state.spectrumRedraw).toHaveBeenCalled();
    expect(state.drawGauge).not.toHaveBeenCalled();

    element("#start-btn").dispatch("click");
    await flush();
    expect(element("#error").textContent).toBe("");
    expect(state.spectrumActive).toHaveBeenLastCalledWith(true);

    dial.dispatch("click");
    expect(documentElement.dataset.display).toBe("dial");
    expect(stored.get(KEY)).toBe("dial");
    expect(state.drawGauge).toHaveBeenCalled();

    resonance.dispatch("click");
    expect(documentElement.dataset.display).toBe("resonance");
    expect(stored.get(KEY)).toBe("resonance");
  });
});

describe("instrument page code and copy", () => {
  const source = import.meta.glob("../src/**/*.{ts,css}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  const pages = import.meta.glob(
    ["../guitar/index.html", "../ukulele/index.html", "../baritoneukulele/index.html", "../guitalele/index.html"],
    { query: "?raw", import: "default", eager: true },
  ) as Record<string, string>;

  it("does not load the spectrum or display-switch code through instrument pages", () => {
    const seen = new Set<string>();
    const resolvePath = (from: string, spec: string): string => {
      const parts = from.split("/").slice(0, -1);
      for (const part of spec.split("/")) {
        if (part === "..") parts.pop();
        else if (part !== ".") parts.push(part);
      }
      const joined = parts.join("/");
      return joined.endsWith(".css") || joined.endsWith(".ts") ? joined : joined + ".ts";
    };
    const visit = (file: string): void => {
      if (seen.has(file) || source[file] === undefined) return;
      seen.add(file);
      for (const match of source[file]!.matchAll(/(?:import|export)\s+(?!type\b)(?:[^;"']*?from\s*)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) {
        const spec = match[1] ?? match[2] ?? "";
        if (spec.startsWith(".")) visit(resolvePath(file, spec));
      }
    };
    visit("../src/main.ts");
    expect(seen.has("../src/ui/gauge.ts")).toBe(true);
    expect(seen.has("../src/ui/spectrum.ts")).toBe(false);
    expect(seen.has("../src/ui/display-mode.ts")).toBe(false);
  });

  it("does not mention the resonance view in instrument page content or FAQs", () => {
    expect(Object.keys(pages)).toHaveLength(4);
    for (const html of Object.values(pages)) {
      expect(html).not.toMatch(/resonance/i);
    }
  });
});
