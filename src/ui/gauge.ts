import { IN_TUNE_CENTS } from "../pitch/notes";

export function drawGauge(
  canvas: HTMLCanvasElement,
  cents: number | null,
  inTune: boolean,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssWidth = canvas.clientWidth || 360;
  const cssHeight = canvas.clientHeight || 168;
  if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  const cx = cssWidth / 2;
  const cy = cssHeight - 18;
  const radius = Math.min(cssWidth * 0.42, cssHeight - 28);
  const start = Math.PI;
  const end = 2 * Math.PI;

  ctx.lineCap = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#243040";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, start, end);
  ctx.stroke();

  const inTuneSpan = (IN_TUNE_CENTS / 50) * Math.PI;
  ctx.strokeStyle = inTune ? "#3ee08a" : "#1d6b45";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 1.5 * Math.PI - inTuneSpan, 1.5 * Math.PI + inTuneSpan);
  ctx.stroke();

  ctx.fillStyle = "#9aa6b5";
  ctx.font = "12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("♭", cx - radius + 4, cy - 8);
  ctx.fillText("♯", cx + radius - 4, cy - 8);

  const clamped = cents === null ? 0 : Math.max(-50, Math.min(50, cents));
  const angle = 1.5 * Math.PI + (clamped / 50) * (Math.PI / 2);
  const needleLength = radius - 16;
  const nx = cx + Math.cos(angle) * needleLength;
  const ny = cy + Math.sin(angle) * needleLength;

  const needleColor =
    cents === null ? "#5c6774" : inTune ? "#3ee08a" : cents < 0 ? "#7eb6ff" : "#ff8a6a";
  ctx.strokeStyle = needleColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(nx, ny);
  ctx.stroke();

  ctx.fillStyle = needleColor;
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
}
