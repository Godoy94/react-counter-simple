import { describe, expect, it } from 'vitest';
import {
  clampValue,
  createCounter,
  decrementCounter,
  getProgressPercent,
  incrementCounter,
  redoCounter,
  resetCounter,
  undoCounter,
  updateCounterConfig,
} from './counterLogic';

describe('counterLogic', () => {
  it('clamps values within min and max bounds', () => {
    expect(clampValue(5, 0, 10)).toBe(5);
    expect(clampValue(-4, 0, 10)).toBe(0);
    expect(clampValue(18, 0, 10)).toBe(10);
    expect(clampValue(-4, null, 10)).toBe(-4);
  });

  it('increments and decrements respecting step and limits', () => {
    let counter = createCounter({ name: 'Teste', value: 8, step: 5, min: 0, max: 10 });
    counter = incrementCounter(counter);
    expect(counter.value).toBe(10);
    expect(counter.history[0]?.action).toBe('increment');

    counter = decrementCounter(counter);
    expect(counter.value).toBe(5);
    expect(counter.history[0]?.action).toBe('decrement');
  });

  it('supports undo and redo stacks', () => {
    let counter = createCounter({ value: 0, step: 3 });
    counter = incrementCounter(counter);
    counter = incrementCounter(counter);
    expect(counter.value).toBe(6);

    counter = undoCounter(counter);
    expect(counter.value).toBe(3);

    counter = redoCounter(counter);
    expect(counter.value).toBe(6);
  });

  it('resets to 0 or min when min is positive', () => {
    let counter = createCounter({ value: 25, min: 10, max: 50 });
    counter = resetCounter(counter);
    expect(counter.value).toBe(10);
  });

  it('calculates progress percentage when both limits exist', () => {
    const counter = createCounter({ value: 15, min: 10, max: 30 });
    expect(getProgressPercent(counter)).toBe(25);
    const unbounded = createCounter({ value: 15, min: 0, max: null });
    expect(getProgressPercent(unbounded)).toBeNull();
  });

  it('clamps current value when updating limits', () => {
    const counter = createCounter({ value: 50, min: 0, max: 100 });
    const updated = updateCounterConfig(counter, { max: 20 });
    expect(updated.value).toBe(20);
    expect(updated.max).toBe(20);
  });
});
