import "./style.css";
import { registerAppWorker } from "./pwa";
import { setupInstallButton } from "./install";

registerAppWorker();
setupInstallButton();
