export type HistoryAction = 'increment' | 'decrement' | 'reset' | 'set' | 'undo' | 'redo';

export interface HistoryEntry {
  id: string;
  action: HistoryAction;
  previousValue: number;
  nextValue: number;
  delta: number;
  timestamp: string;
}

export interface CounterItem {
  id: string;
  name: string;
  value: number;
  step: number;
  min: number | null;
  max: number | null;
  past: number[];
  future: number[];
  history: HistoryEntry[];
  createdAt: string;
}

export interface CountersStore {
  counters: CounterItem[];
  activeId: string;
}
