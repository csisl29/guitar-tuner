import { localDateKey, puzzleNumber } from "./seed";
import type { CapturedNote } from "./segment";
import type { RoundScore } from "./score";

export const DAILY_STORAGE_KEY = "ad-free-tuner-daily-ear";

export interface StoredRound {
  captured: CapturedNote[];
  score: RoundScore;
}

export interface DailyProgress {
  dateKey: string;
  puzzleNumber: number;
  rounds: Array<StoredRound | null>;
  completed: boolean;
  overall: number | null;
}

export interface DailyStats {
  lastCompletedDate: string | null;
  streak: number;
  bestScore: number;
}

export interface DailyStore {
  progress: DailyProgress | null;
  stats: DailyStats;
}

const EMPTY_STATS: DailyStats = {
  lastCompletedDate: null,
  streak: 0,
  bestScore: 0,
};

function emptyProgress(dateKey: string): DailyProgress {
  return {
    dateKey,
    puzzleNumber: puzzleNumber(dateKey),
    rounds: [null, null, null],
    completed: false,
    overall: null,
  };
}

function readRaw(): DailyStore {
  try {
    const raw = localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) {
      return { progress: null, stats: { ...EMPTY_STATS } };
    }
    const parsed = JSON.parse(raw) as DailyStore;
    return {
      progress: parsed.progress ?? null,
      stats: {
        lastCompletedDate: parsed.stats?.lastCompletedDate ?? null,
        streak: parsed.stats?.streak ?? 0,
        bestScore: parsed.stats?.bestScore ?? 0,
      },
    };
  } catch {
    return { progress: null, stats: { ...EMPTY_STATS } };
  }
}

function writeRaw(store: DailyStore): void {
  localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(store));
}

export function loadDailyState(dateKey: string = localDateKey()): {
  progress: DailyProgress;
  stats: DailyStats;
} {
  const store = readRaw();
  const progress =
    store.progress && store.progress.dateKey === dateKey ? store.progress : emptyProgress(dateKey);
  return { progress, stats: store.stats };
}

export function saveRoundResult(
  dateKey: string,
  roundIndex: number,
  result: StoredRound,
): DailyProgress {
  const store = readRaw();
  const progress =
    store.progress && store.progress.dateKey === dateKey ? store.progress : emptyProgress(dateKey);
  if (progress.rounds[roundIndex]) {
    return progress;
  }
  progress.rounds[roundIndex] = result;
  store.progress = progress;
  writeRaw(store);
  return progress;
}

function previousDateKey(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year!, month! - 1, day!));
  date.setUTCDate(date.getUTCDate() - 1);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function completeDaily(dateKey: string, overall: number): DailyStats {
  const store = readRaw();
  const progress =
    store.progress && store.progress.dateKey === dateKey ? store.progress : emptyProgress(dateKey);
  progress.completed = true;
  progress.overall = overall;
  store.progress = progress;

  const stats = store.stats;
  if (stats.lastCompletedDate !== dateKey) {
    stats.streak = stats.lastCompletedDate === previousDateKey(dateKey) ? stats.streak + 1 : 1;
    stats.lastCompletedDate = dateKey;
  }
  stats.bestScore = Math.max(stats.bestScore, overall);
  store.stats = stats;
  writeRaw(store);
  return stats;
}

export function allRoundsComplete(progress: DailyProgress): boolean {
  return progress.rounds.every((round) => round !== null);
}
