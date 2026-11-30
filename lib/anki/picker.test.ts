import { describe, expect, it } from "vitest";

import { addWords } from "./picker";

describe("addWords", () => {
  it("adds new words after the current ones", () => {
    expect(addWords(["大学"], ["爱", "好"], {}, true)).toEqual({ words: ["大学", "爱", "好"], added: 2, known: 0, already: 0, overLimit: 0 });
  });

  it("skips words already listed and known words", () => {
    const r = addWords(["爱"], ["爱", "好", "爱好"], { 好: "2026-11-01" }, true);
    expect(r).toEqual({ words: ["爱", "爱好"], added: 1, known: 1, already: 1, overLimit: 0 });
  });

  it("keeps known words when asked to", () => {
    expect(addWords([], ["好"], { 好: "2026-11-01" }, false).words).toEqual(["好"]);
  });

  it("stops at the limit and counts the rest", () => {
    const r = addWords(["a"], ["b", "c", "d"], {}, true, 3);
    expect(r.words).toEqual(["a", "b", "c"]);
    expect(r.overLimit).toBe(1);
  });
});
