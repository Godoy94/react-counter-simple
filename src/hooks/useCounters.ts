import { useCallback, useEffect, useState } from 'react';
import type { CounterItem, CountersStore } from '../types/counter';
import {
  applyValueChange,
  createCounter,
  createDefaultStore,
  decrementCounter,
  incrementCounter,
  redoCounter,
  resetCounter,
  undoCounter,
  updateCounterConfig,
} from '../utils/counterLogic';

const STORAGE_KEY = 'react-counter-simple:store:v1';

function loadStore(): CountersStore {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore();
    const parsed = JSON.parse(raw) as CountersStore;
    if (!Array.isArray(parsed.counters) || parsed.counters.length === 0) {
      return createDefaultStore();
    }
    const validActive = parsed.counters.some((c) => c.id === parsed.activeId)
      ? parsed.activeId
      : parsed.counters[0].id;
    return {
      counters: parsed.counters,
      activeId: validActive,
    };
  } catch {
    return createDefaultStore();
  }
}

export function useCounters() {
  const [store, setStore] = useState<CountersStore>(() => loadStore());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage quota errors
    }
  }, [store]);

  const activeCounter =
    store.counters.find((c) => c.id === store.activeId) ?? store.counters[0];

  const updateActive = useCallback((updater: (counter: CounterItem) => CounterItem) => {
    setStore((prev) => ({
      ...prev,
      counters: prev.counters.map((item) =>
        item.id === prev.activeId ? updater(item) : item
      ),
    }));
  }, []);

  const increment = useCallback(() => updateActive(incrementCounter), [updateActive]);
  const decrement = useCallback(() => updateActive(decrementCounter), [updateActive]);
  const reset = useCallback(() => updateActive(resetCounter), [updateActive]);
  const undo = useCallback(() => updateActive(undoCounter), [updateActive]);
  const redo = useCallback(() => updateActive(redoCounter), [updateActive]);

  const setExactValue = useCallback(
    (value: number) => updateActive((c) => applyValueChange(c, value, 'set')),
    [updateActive]
  );

  const updateConfig = useCallback(
    (updates: Partial<Pick<CounterItem, 'name' | 'step' | 'min' | 'max'>>) =>
      updateActive((c) => updateCounterConfig(c, updates)),
    [updateActive]
  );

  const clearHistory = useCallback(() => {
    updateActive((c) => ({ ...c, history: [] }));
  }, [updateActive]);

  const selectCounter = useCallback((id: string) => {
    setStore((prev) => ({ ...prev, activeId: id }));
  }, []);

  const addCounter = useCallback((name: string, step = 1) => {
    const created = createCounter({ name, step });
    setStore((prev) => ({
      counters: [created, ...prev.counters],
      activeId: created.id,
    }));
  }, []);

  const duplicateCounter = useCallback((id: string) => {
    setStore((prev) => {
      const target = prev.counters.find((c) => c.id === id);
      if (!target) return prev;
      const copy = createCounter({
        name: `${target.name} (Cópia)`,
        value: target.value,
        step: target.step,
        min: target.min,
        max: target.max,
      });
      return {
        counters: [copy, ...prev.counters],
        activeId: copy.id,
      };
    });
  }, []);

  const deleteCounter = useCallback((id: string) => {
    setStore((prev) => {
      if (prev.counters.length <= 1) return prev;
      const remaining = prev.counters.filter((c) => c.id !== id);
      const nextActive = prev.activeId === id ? remaining[0].id : prev.activeId;
      return {
        counters: remaining,
        activeId: nextActive,
      };
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (isEditing) return;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault();
        redo();
        return;
      }

      if (event.key === 'ArrowUp' || event.key === '+' || event.key === '=') {
        event.preventDefault();
        increment();
      } else if (event.key === 'ArrowDown' || event.key === '-') {
        event.preventDefault();
        decrement();
      } else if (event.key.toLowerCase() === 'r' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        reset();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [increment, decrement, reset, undo, redo]);

  return {
    counters: store.counters,
    activeCounter,
    selectCounter,
    addCounter,
    duplicateCounter,
    deleteCounter,
    increment,
    decrement,
    reset,
    undo,
    redo,
    setExactValue,
    updateConfig,
    clearHistory,
  };
}
