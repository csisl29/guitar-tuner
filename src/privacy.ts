import "./style.css";
import { registerAppWorker } from "./pwa";
import { setupShare } from "./ui/share";

registerAppWorker();
setupShare();
