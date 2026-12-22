import type { RoundScore } from "./score";

export interface ShareCardInput {
  puzzleNumber: number;
  rounds: readonly Pick<RoundScore, "emojiRow" | "percent">[];
  overall: number;
}

export function formatShareCard(input: ShareCardInput): string {
  const lines = [`Ad-Free Tuner · Daily Ear #${input.puzzleNumber}`];
  input.rounds.forEach((round, index) => {
    lines.push(`R${index + 1} ${round.emojiRow} ${round.percent}%`);
  });
  lines.push(`Overall: ${input.overall}% · adfreetuner.com/daily`);
  return lines.join("\n");
}

export async function shareScore(text: string): Promise<"shared" | "copied" | "failed"> {
  const nav = globalThis.navigator as Navigator & {
    share?: (data: { text: string }) => Promise<void>;
    clipboard?: { writeText: (value: string) => Promise<void> };
  };

  if (typeof nav?.share === "function") {
    try {
      await nav.share({ text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return "failed";
      }
    }
  }

  try {
    if (nav?.clipboard?.writeText) {
      await nav.clipboard.writeText(text);
      return "copied";
    }
  } catch {
    // Fall through to the textarea copy path.
  }

  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "true");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.append(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok ? "copied" : "failed";
  } catch {
    return "failed";
  }
}
