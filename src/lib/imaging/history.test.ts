import { describe, it, expect } from "vitest";
import {
  EMPTY_HISTORY,
  appliedOps,
  pushOp,
  canUndo,
  canRedo,
  undo,
  redo,
  type EditHistory,
} from "./history";
import type { Operation } from "./types";

const rotate: Operation = { type: "rotate", degrees: 90 };
const flip: Operation = { type: "flip", axis: "horizontal" };

describe("pushOp", () => {
  it("appends an op and moves the cursor to the end", () => {
    const next = pushOp(EMPTY_HISTORY, rotate);
    expect(next.ops).toHaveLength(1);
    expect(next.cursor).toBe(1);
    expect(appliedOps(next)).toEqual([rotate]);
  });

  it("does not mutate the original history", () => {
    pushOp(EMPTY_HISTORY, rotate);
    expect(EMPTY_HISTORY.ops).toHaveLength(0);
    expect(EMPTY_HISTORY.cursor).toBe(0);
  });

  it("drops redo-able ops when pushing after an undo", () => {
    const two = pushOp(pushOp(EMPTY_HISTORY, rotate), flip);
    const afterUndo = undo(two); // cursor at 1
    const branched = pushOp(afterUndo, flip);
    expect(branched.ops).toEqual([rotate, flip]);
    expect(canRedo(branched)).toBe(false);
  });
});

describe("undo / redo", () => {
  it("reports canUndo and canRedo based on the cursor position", () => {
    const one = pushOp(EMPTY_HISTORY, rotate);
    expect(canUndo(one)).toBe(true);
    expect(canRedo(one)).toBe(false);
    const back = undo(one);
    expect(canUndo(back)).toBe(false);
    expect(canRedo(back)).toBe(true);
  });

  it("undo then redo restores the applied op list", () => {
    const one = pushOp(EMPTY_HISTORY, rotate);
    expect(appliedOps(redo(undo(one)))).toEqual([rotate]);
  });

  it("is a no-op at the ends of the history", () => {
    expect(undo(EMPTY_HISTORY)).toBe(EMPTY_HISTORY);
    const one = pushOp(EMPTY_HISTORY, rotate);
    expect(redo(one)).toBe(one);
  });
});
