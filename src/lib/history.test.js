import { describe, it, expect } from 'vitest';
import { history, record, undo, redo, step } from './history.js';

describe('undo', () => {
  it('goes back and forward', () => {
    let h = record(record(history('a'), 'b'), 'c');
    h = undo(h); expect(h.now).toBe('b');
    h = undo(h); expect(h.now).toBe('a');
    expect(undo(h)).toBe(h);
    h = redo(h); expect(h.now).toBe('b');
    h = record(h, 'd'); expect(redo(h)).toBe(h); // a new edit drops what was undone
  });
  it('undoes a burst of typing as one, but not two fields or two bursts', () => {
    let h = history('');
    h = record(h, '1', 'text:1', 1000);
    h = record(h, '12', 'text:1', 1300);
    h = record(h, '12!', 'label:1', 1400);
    h = record(h, '12!?', 'label:1', 9000);
    expect(h.past).toEqual(['', '12', '12!']);
  });
});

describe('step', () => {
  it('moves the number at the caret by its last digit', () => {
    expect(step('1200 * 12', 2, 1)).toEqual({ text: '1201 * 12', caret: 4 });
    expect(step('1200 * 12', 9, -1)).toEqual({ text: '1200 * 11', caret: 9 });
    expect(step('@1 * 0.30', 9, 1)).toEqual({ text: '@1 * 0.31', caret: 9 });
    expect(step('9', 1, 1, true)).toEqual({ text: '19', caret: 2 });
    expect(step('3', 1, -1, true)).toEqual({ text: '0', caret: 1 });
  });
  it('leaves links, names and empty space alone', () => {
    expect(step('@12 + x', 2, 1)).toBeNull();
    expect(step('log10(x)', 4, 1)).toBeNull();
    expect(step('2 + x', 4, 1)).toBeNull();
  });
});
