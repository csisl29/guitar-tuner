import "./style.css";
import { registerAppWorker } from "./pwa";
import { setupShare } from "./ui/share";
import { setupInstallButton } from "./install";

registerAppWorker();
setupShare();
setupInstallButton();
