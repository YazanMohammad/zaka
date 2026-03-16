export interface InputDetail {
  label: string;
  value: string;
}

export interface HistoryEntry {
  id: string;
  type: string;
  zakat: number;
  total: number;
  currency: string;
  date: string;
  extra?: string;
  inputs?: InputDetail[];
  goldPriceUsed?: number;
  silverPriceUsed?: number;
}

const STORAGE_KEY = "zakat_history";

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addToHistory(entry: Omit<HistoryEntry, "id">): void {
  if (typeof window === "undefined") return;
  const history = getHistory();
  const newEntry: HistoryEntry = { ...entry, id: Date.now().toString() };
  history.unshift(newEntry);
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 20)));
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
}
