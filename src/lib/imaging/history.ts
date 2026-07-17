import type { Operation } from "./types";

/**
 * Undo/redo as a cursor over an operation list (PRODUCT_SPEC §4.9).
 * Immutable: every mutation returns a new EditHistory.
 */
export interface EditHistory {
  ops: readonly Operation[];
  cursor: number; // number of applied ops (0..ops.length)
}

export const EMPTY_HISTORY: EditHistory = { ops: [], cursor: 0 };

export function appliedOps(history: EditHistory): readonly Operation[] {
  return history.ops.slice(0, history.cursor);
}

export function pushOp(history: EditHistory, op: Operation): EditHistory {
  const ops = [...appliedOps(history), op];
  return { ops, cursor: ops.length };
}

export function canUndo(history: EditHistory): boolean {
  return history.cursor > 0;
}

export function canRedo(history: EditHistory): boolean {
  return history.cursor < history.ops.length;
}

export function undo(history: EditHistory): EditHistory {
  return canUndo(history) ? { ...history, cursor: history.cursor - 1 } : history;
}

export function redo(history: EditHistory): EditHistory {
  return canRedo(history) ? { ...history, cursor: history.cursor + 1 } : history;
}
