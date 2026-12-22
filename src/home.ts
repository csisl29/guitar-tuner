import "./style.css";
import { registerAppWorker } from "./pwa";

const groups = [
  {
    toggle: document.querySelector<HTMLButtonElement>("#guitar-toggle"),
    panel: document.querySelector<HTMLElement>("#guitar-panel"),
  },
  {
    toggle: document.querySelector<HTMLButtonElement>("#bowed-toggle"),
    panel: document.querySelector<HTMLElement>("#bowed-panel"),
  },
  {
    toggle: document.querySelector<HTMLButtonElement>("#folk-toggle"),
    panel: document.querySelector<HTMLElement>("#folk-panel"),
  },
];

function setExpanded(toggle: HTMLButtonElement, panel: HTMLElement, expanded: boolean): void {
  toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  panel.hidden = !expanded;
}

for (const group of groups) {
  group.toggle?.addEventListener("click", () => {
    if (!group.toggle || !group.panel) {
      return;
    }
    const open = group.toggle.getAttribute("aria-expanded") !== "true";
    for (const other of groups) {
      if (!other.toggle || !other.panel) {
        continue;
      }
      setExpanded(other.toggle, other.panel, other === group ? open : false);
    }
  });
}

registerAppWorker();
