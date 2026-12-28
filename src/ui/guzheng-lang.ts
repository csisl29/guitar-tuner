/**
 * Lightweight EN / 中文 toggle for the guzheng page only.
 *
 * Static copy is marked in guzheng/index.html with data-i18n (text),
 * data-i18n-html (markup with links) or data-i18n-aria (aria-label).
 * Text written by the tuner at runtime (callouts, prompts, errors, mic
 * labels) goes through translateDynamic(). Other instrument pages have no
 * toggle, so every helper is a no-op there and English is returned as-is.
 */

export type GuzhengLang = "en" | "zh";

export const GUZHENG_LANG_STORAGE_KEY = "adfreetuner-guzheng-lang";
export const GUZHENG_LANG_EVENT = "guzheng-language-change";

/** Simplified Chinese for the keyed static copy on the guzheng page. */
export const GUZHENG_ZH: Record<string, string> = {
  back: "← 所有乐器",
  title: "古筝调音器 — 21弦 D大调五声音阶，永久无广告",
  heading: '古筝<span class="brand-tuner">调音器</span>',
  aliases: "21弦 · D大调五声音阶 (D2–D6)",
  tagline: "特色乐器 · 永久无广告",
  board: "21弦古筝示意图",
  diagram: "俯视的21弦古筝，最低音弦在上方",
  prompt: "点选上方或下方的琴弦，然后在古筝上弹响它",
  stop: "停止调音",
  mic: "麦克风",
  micSelect: "麦克风",
  keys: "古筝琴弦，从第21弦（最低音）到第1弦（最高音）",
  keysLabel: "第21弦（最低音）至 第1弦（最高音）",
  guideHeading: "如何为21弦古筝调音",
  guideIntro:
    "标准的21弦古筝采用D大调五声音阶定弦：D、E、F#、A、B（简谱为1、2、3、5、6）。古筝琴弦从1到21编号，第1弦是最靠近演奏者的最高音弦，第21弦是离演奏者最远的最低音弦。从低音到高音依次为：21 D2、20 E2、19 F#2、18 A2、17 B2、16 D3、15 E3、14 F#3、13 A3、12 B3、11 D4、10 E4、9 F#4、8 A4、7 B4、6 D5、5 E5、4 F#5、3 A5、2 B5、1 D6。",
  step1: "浏览器请求麦克风权限时，请允许使用麦克风。",
  step2: "在古筝示意图或下方的编号列表中点选一根琴弦，从21 · D2开始。",
  step3: "用手指或义甲，在雁柱右侧弹响这根弦。",
  step4: "用古筝调音扳手转动这根弦的弦轴，直到调音器显示音准。",
  faqHeading: "古筝调音常见问题",
  greenQ: "古筝上的绿色琴弦是什么？",
  greenA:
    "在标准古筝上，绿色琴弦为A音（简谱5音），即第3、8、13和18弦（A5、A4、A3和A2）。这些绿弦已在上方图示标出，方便你在21根弦中快速找到位置。",
  bridgeQ: "可移动的雁柱有什么作用？",
  bridgeA:
    "每根弦都架在一个可移动的雁柱上。弦轴决定琴弦的音高，移动雁柱会改变琴弦的振动长度，用于微调音高和调整音阶排列。请先用弦轴调音，再检查雁柱的位置。",
  wrenchQ: "如何使用古筝调音扳手？",
  wrenchA:
    "将扳手套在琴弦一端的弦轴上，慢慢转动。拧紧会升高音高，拧松会降低音高。每次只转动一点，因为古筝琴弦的音高变化可能很快。",
  appHeading: "像应用一样使用",
  appText:
    '想像应用一样使用吗？把本网站添加到主屏幕 <span class="nowrap">（<a href="https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios" target="_blank" rel="noopener noreferrer">iPhone</a> / <a href="https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&amp;hl=en" target="_blank" rel="noopener noreferrer">Android</a>）。</span>',
  supportHeading: "支持 Ad-Free Tuner",
  supportText:
    '喜欢这个调音器吗？<a class="donate-link" href="https://ko-fi.com/csisl29" target="_blank" rel="noopener noreferrer">欢迎帮忙分担运行费用。</a>',
};

/** Runtime English strings written by the tuner, with Chinese equivalents. */
const DYNAMIC_ZH: Record<string, string> = {
  "Tighten ↑": "偏低 ↑",
  "Loosen ↓": "偏高 ↓",
  "In tune ✓": "音准 ✓",
  "This browser cannot access the microphone.": "此浏览器无法访问麦克风。",
  "Web Audio is not supported in this browser.": "此浏览器不支持 Web Audio。",
  "Could not start the microphone.": "无法启动麦克风。",
  "Could not switch microphones.": "无法切换麦克风。",
  "Microphone permission was denied. Allow the mic for this site in Chrome, then tap Start again.":
    "麦克风权限被拒绝。请在浏览器中允许本网站使用麦克风，然后再次点选琴弦。",
  "No microphone was found on this device.": "此设备上未找到麦克风。",
  "The microphone is busy or unavailable. Close other apps using it and try again.":
    "麦克风正忙或不可用。请关闭其他正在使用麦克风的应用，然后重试。",
  "Microphone access needs a secure (HTTPS) page.": "使用麦克风需要安全的（HTTPS）页面。",
  "This microphone does not support the requested audio settings.": "此麦克风不支持所请求的音频设置。",
  "Could not start the microphone. Check permissions and try again.": "无法启动麦克风。请检查权限后重试。",
  "Your browser is still filtering the microphone, so notes may not register well. On Windows, turn off Audio Enhancements in Sound settings, or play closer to the mic.":
    "浏览器仍在过滤麦克风声音，音符可能无法准确识别。在 Windows 上，请在声音设置中关闭“音频增强”，或靠近麦克风弹奏。",
  "Not picking up notes well? On Windows, turn off Audio Enhancements in Sound settings, or play closer to the mic.":
    "识别音符不理想？在 Windows 上，请在声音设置中关闭“音频增强”，或靠近麦克风弹奏。",
  "Dismiss tip": "关闭提示",
};

let current: GuzhengLang = "en";
let active = false;

export function guzhengLanguage(): GuzhengLang {
  return active ? current : "en";
}

const DYNAMIC_EN: Record<string, string> = Object.fromEntries(
  Object.entries(DYNAMIC_ZH).map(([english, chinese]) => [chinese, english]),
);

/**
 * Translate a runtime string for the current guzheng language.
 * Accepts either the English or the Chinese form, so text already on the
 * page can be switched back to English. Other pages get the text unchanged.
 */
export function translateDynamic(text: string): string {
  if (!active || !text) {
    return text;
  }
  const english = DYNAMIC_ZH[text] ? text : (DYNAMIC_EN[text] ?? text);
  if (current !== "zh") {
    const micEn = /^麦克风 (\d+)$/.exec(english);
    return micEn ? "Microphone " + micEn[1] : english;
  }
  const direct = DYNAMIC_ZH[english];
  if (direct) {
    return direct;
  }
  const mic = /^Microphone (\d+)$/.exec(english);
  if (mic) {
    return "麦克风 " + mic[1];
  }
  return english;
}

/** Translate the ", tuned" / ", selected" suffixes used in string button labels. */
export function translateSuffix(suffix: ", tuned" | ", selected"): string {
  if (!active || current !== "zh") {
    return suffix;
  }
  return suffix === ", tuned" ? "，已调准" : "，已选中";
}

function readStored(): GuzhengLang {
  try {
    return localStorage.getItem(GUZHENG_LANG_STORAGE_KEY) === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
}

function store(lang: GuzhengLang): void {
  try {
    localStorage.setItem(GUZHENG_LANG_STORAGE_KEY, lang);
  } catch {
    // Storage can be unavailable (private mode); the choice still applies for this visit.
  }
}

const originalText = new WeakMap<Element, string>();
const originalHtml = new WeakMap<Element, string>();
const originalAria = new WeakMap<Element, string>();
let originalTitle: string | null = null;

function applyStatic(lang: GuzhengLang): void {
  const zh = lang === "zh";
  document.documentElement.lang = zh ? "zh-Hans" : "en";

  originalTitle ??= document.title;
  document.title = zh ? GUZHENG_ZH.title! : originalTitle;

  for (const el of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    if (!originalText.has(el)) {
      originalText.set(el, el.textContent ?? "");
    }
    const translated = GUZHENG_ZH[el.dataset.i18n ?? ""];
    el.textContent = zh && translated ? translated : originalText.get(el)!;
  }
  for (const el of document.querySelectorAll<HTMLElement>("[data-i18n-html]")) {
    if (!originalHtml.has(el)) {
      originalHtml.set(el, el.innerHTML);
    }
    const translated = GUZHENG_ZH[el.dataset.i18nHtml ?? ""];
    el.innerHTML = zh && translated ? translated : originalHtml.get(el)!;
  }
  for (const el of document.querySelectorAll<Element>("[data-i18n-aria]")) {
    if (!originalAria.has(el)) {
      originalAria.set(el, el.getAttribute("aria-label") ?? "");
    }
    const translated = GUZHENG_ZH[el.getAttribute("data-i18n-aria") ?? ""];
    el.setAttribute("aria-label", zh && translated ? translated : originalAria.get(el)!);
  }
  applyDiagramLabels(zh);

  for (const button of document.querySelectorAll<HTMLButtonElement>(".lang-toggle [data-lang]")) {
    button.setAttribute("aria-pressed", button.dataset.lang === lang ? "true" : "false");
  }
}

/** Diagram strings get their aria-labels from the headstock renderer, so translate them in place. */
function applyDiagramLabels(zh: boolean): void {
  const svg = document.querySelector<SVGSVGElement>("#headstock svg.guzheng-svg");
  if (svg) {
    if (!originalAria.has(svg)) {
      originalAria.set(svg, svg.getAttribute("aria-label") ?? "");
    }
    svg.setAttribute("aria-label", zh ? GUZHENG_ZH.diagram! : originalAria.get(svg)!);
  }
  const groups = document.querySelectorAll<SVGGElement>("#headstock .guzheng-string");
  for (const group of groups) {
    if (!originalAria.has(group)) {
      originalAria.set(group, group.getAttribute("aria-label") ?? "");
    }
    const english = originalAria.get(group)!;
    if (!zh) {
      group.setAttribute("aria-label", english);
      continue;
    }
    const match = /^String (\d+), ([^,]+)(, green A string)?$/.exec(english);
    group.setAttribute(
      "aria-label",
      match ? `第${match[1]}弦，${match[2]}${match[3] ? "，绿色A弦" : ""}` : english,
    );
  }
}

function setLanguage(lang: GuzhengLang, persist: boolean): void {
  current = lang;
  applyStatic(lang);
  if (persist) {
    store(lang);
  }
  document.dispatchEvent(new CustomEvent(GUZHENG_LANG_EVENT));
}

/**
 * Wire the EN / 中文 toggle. Does nothing on pages without one.
 * Call after the diagram has been rendered so its labels can be translated.
 */
export function initGuzhengLanguage(): void {
  const toggle = document.querySelector<HTMLElement>(".lang-toggle");
  if (!toggle || document.body.dataset.instrument !== "guzheng") {
    return;
  }
  active = true;
  for (const button of toggle.querySelectorAll<HTMLButtonElement>("[data-lang]")) {
    button.addEventListener("click", () => {
      const lang: GuzhengLang = button.dataset.lang === "zh" ? "zh" : "en";
      if (lang !== current) {
        setLanguage(lang, true);
      }
    });
  }
  setLanguage(readStored(), false);
  watchGuzhengDynamicText();
}

/**
 * The Windows desktop tip is created on demand, so translate it whenever it
 * appears or its text changes while the guzheng page is in Chinese.
 */
function watchGuzhengDynamicText(): void {
  if (!active || typeof MutationObserver === "undefined") {
    return;
  }
  const translateTip = (): void => {
    const tipText = document.querySelector<HTMLElement>(".windows-tip-text");
    if (tipText?.textContent) {
      const next = translateDynamic(tipText.textContent);
      if (next !== tipText.textContent) {
        tipText.textContent = next;
      }
    }
    const dismiss = document.querySelector<HTMLElement>(".windows-tip-dismiss");
    const label = dismiss?.getAttribute("aria-label");
    if (dismiss && label) {
      const next = translateDynamic(label);
      if (next !== label) {
        dismiss.setAttribute("aria-label", next);
      }
    }
  };
  const observer = new MutationObserver(() => translateTip());
  observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener(GUZHENG_LANG_EVENT, () => translateTip());
}
