// Undo for the whole sheet, and stepping the number under the caret. Pure, like sheet.js.

const KEEP = 200, PAUSE = 800;

export const history = (now) => ({ past: [], now, future: [], tag: null, at: 0 });

/** A new sheet. Edits with the same tag less than 0.8 s apart (typing one word, one drag) undo as one. */
export function record(h, next, tag = null, at = Date.now()) {
  if (next === h.now) return h;
  const same = tag !== null && tag === h.tag && at - h.at < PAUSE;
  return { past: same ? h.past : [...h.past, h.now].slice(-KEEP), now: next, future: [], tag, at };
}

export function undo(h) {
  if (!h.past.length) return h;
  return { past: h.past.slice(0, -1), now: h.past.at(-1), future: [h.now, ...h.future], tag: null, at: 0 };
}

export function redo(h) {
  if (!h.future.length) return h;
  return { past: [...h.past, h.now], now: h.future[0], future: h.future.slice(1), tag: null, at: 0 };
}

/**
 * The number the caret touches, moved by one of its own last digit (3.50 goes to 3.51), or by ten with `big`.
 * Returns the new text and where the number now ends, or null when the caret is not on a number.
 * The digits of a link (@12) and of a name (log10) are not numbers. It stops at zero: a minus is not part of a number here.
 */
export function step(text, caret, dir, big = false) {
  for (const m of text.matchAll(/(?<![@\w.])(?:\d+(?:\.\d+)?|\.\d+)/g)) {
    const end = m.index + m[0].length;
    if (caret < m.index || caret > end) continue;
    const places = (m[0].split('.')[1] || '').length;
    const value = Math.max(0, Number(m[0]) + dir * (big ? 10 : 1) / 10 ** places).toFixed(places);
    return { text: text.slice(0, m.index) + value + text.slice(end), caret: m.index + value.length };
  }
  return null;
}
