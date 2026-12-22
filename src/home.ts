import "./style.css";
import { registerAppWorker } from "./pwa";

const guitarToggle = document.querySelector<HTMLButtonElement>("#guitar-toggle");
const guitarPanel = document.querySelector<HTMLElement>("#guitar-panel");

guitarToggle?.addEventListener("click", () => {
  if (!guitarPanel) {
    return;
  }
  const expanded = guitarToggle.getAttribute("aria-expanded") === "true";
  guitarToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
  guitarPanel.hidden = expanded;
});

registerAppWorker();
