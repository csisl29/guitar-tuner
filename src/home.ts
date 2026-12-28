import "./style.css";
import { registerAppWorker } from "./pwa";

const toggle = document.querySelector<HTMLButtonElement>("#essentials-toggle");
const panel = document.querySelector<HTMLElement>("#essentials-panel");

toggle?.addEventListener("click", () => {
  if (!toggle || !panel) {
    return;
  }
  const open = toggle.getAttribute("aria-expanded") !== "true";
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  panel.hidden = !open;
});

registerAppWorker();
