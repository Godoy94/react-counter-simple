import type { CounterItem, CountersStore, HistoryAction, HistoryEntry } from '../types/counter';

const MAX_UNDO_STACK = 50;
const MAX_HISTORY_ENTRIES = 30;

export function createId(prefix = 'cnt'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function clampValue(value: number, min: number | null, max: number | null): number {
  let result = value;
  if (min !== null && result < min) result = min;
  if (max !== null && result > max) result = max;
  return result;
}

export function createCounter(partial?: Partial<Pick<CounterItem, 'name' | 'value' | 'step' | 'min' | 'max'>>): CounterItem {
  const min = partial?.min ?? null;
  const max = partial?.max ?? null;
  const initialValue = clampValue(partial?.value ?? 0, min, max);
  const step = partial?.step && partial.step > 0 ? partial.step : 1;

  return {
    id: createId('counter'),
    name: partial?.name?.trim() || 'Contador Principal',
    value: initialValue,
    step,
    min,
    max,
    past: [],
    future: [],
    history: [],
    createdAt: new Date().toISOString(),
  };
}

export function createDefaultStore(): CountersStore {
  const primary = createCounter({ name: 'Meta de Estudos', value: 12, step: 1, min: 0, max: 30 });
  const secondary = createCounter({ name: 'Repetições de Treino', value: 25, step: 5, min: 0, max: 100 });
  const tertiary = createCounter({ name: 'Público no Evento', value: 48, step: 1, min: 0, max: null });

  return {
    counters: [primary, secondary, tertiary],
    activeId: primary.id,
  };
}

function buildEntry(action: HistoryAction, previousValue: number, nextValue: number): HistoryEntry {
  return {
    id: createId('hist'),
    action,
    previousValue,
    nextValue,
    delta: nextValue - previousValue,
    timestamp: new Date().toISOString(),
  };
}

export function applyValueChange(
  counter: CounterItem,
  targetValue: number,
  action: Exclude<HistoryAction, 'undo' | 'redo'>
): CounterItem {
  const nextValue = clampValue(targetValue, counter.min, counter.max);
  if (nextValue === counter.value) {
    return counter;
  }

  const past = [...counter.past, counter.value].slice(-MAX_UNDO_STACK);
  const entry = buildEntry(action, counter.value, nextValue);
  const history = [entry, ...counter.history].slice(0, MAX_HISTORY_ENTRIES);

  return {
    ...counter,
    value: nextValue,
    past,
    future: [],
    history,
  };
}

export function incrementCounter(counter: CounterItem): CounterItem {
  return applyValueChange(counter, counter.value + counter.step, 'increment');
}

export function decrementCounter(counter: CounterItem): CounterItem {
  return applyValueChange(counter, counter.value - counter.step, 'decrement');
}

export function resetCounter(counter: CounterItem): CounterItem {
  const base = counter.min !== null && counter.min > 0 ? counter.min : 0;
  return applyValueChange(counter, base, 'reset');
}

export function undoCounter(counter: CounterItem): CounterItem {
  if (counter.past.length === 0) return counter;
  const previousValue = counter.past[counter.past.length - 1];
  const past = counter.past.slice(0, -1);
  const future = [counter.value, ...counter.future].slice(0, MAX_UNDO_STACK);
  const entry = buildEntry('undo', counter.value, previousValue);

  return {
    ...counter,
    value: previousValue,
    past,
    future,
    history: [entry, ...counter.history].slice(0, MAX_HISTORY_ENTRIES),
  };
}

export function redoCounter(counter: CounterItem): CounterItem {
  if (counter.future.length === 0) return counter;
  const nextValue = counter.future[0];
  const future = counter.future.slice(1);
  const past = [...counter.past, counter.value].slice(-MAX_UNDO_STACK);
  const entry = buildEntry('redo', counter.value, nextValue);

  return {
    ...counter,
    value: nextValue,
    past,
    future,
    history: [entry, ...counter.history].slice(0, MAX_HISTORY_ENTRIES),
  };
}

export function updateCounterConfig(
  counter: CounterItem,
  updates: Partial<Pick<CounterItem, 'name' | 'step' | 'min' | 'max'>>
): CounterItem {
  const nextMin = updates.min !== undefined ? updates.min : counter.min;
  let nextMax = updates.max !== undefined ? updates.max : counter.max;

  if (nextMin !== null && nextMax !== null && nextMax < nextMin) {
    nextMax = nextMin;
  }

  const nextStep =
    updates.step !== undefined && Number.isFinite(updates.step) && updates.step > 0
      ? Math.floor(updates.step)
      : counter.step;

  const clampedValue = clampValue(counter.value, nextMin, nextMax);

  return {
    ...counter,
    name: updates.name !== undefined ? updates.name : counter.name,
    step: nextStep,
    min: nextMin,
    max: nextMax,
    value: clampedValue,
  };
}

export function getProgressPercent(counter: CounterItem): number | null {
  if (counter.min === null || counter.max === null || counter.max <= counter.min) {
    return null;
  }
  const ratio = (counter.value - counter.min) / (counter.max - counter.min);
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

export function formatActionLabel(action: HistoryAction): string {
  switch (action) {
    case 'increment':
      return 'Incremento';
    case 'decrement':
      return 'Decremento';
    case 'reset':
      return 'Reinício';
    case 'set':
      return 'Valor definido';
    case 'undo':
      return 'Desfeito';
    case 'redo':
      return 'Refeito';
  }
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--:--';
  return date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
