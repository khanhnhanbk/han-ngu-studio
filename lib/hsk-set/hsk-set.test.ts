import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { parseEntries } from "@/lib/lesson/paste";

import {
  HSK_SET_LEVELS,
  hskSetClampRange,
  hskSetEntryLines,
  hskSetLessonCount,
  hskSetLessonRange,
  hskSetPick,
  type HskSetRow,
} from "./sets";

const read = (level: string): HskSetRow[] =>
  JSON.parse(readFileSync(join(process.cwd(), "public/data/hsk", `${level}.json`), "utf8"));

const csvCount = (level: string) =>
  readFileSync(join(process.cwd(), "assets/dictionary/vocab_hsk30.csv"), "utf8")
    .split("\n")
    .filter((l) => l.startsWith(`${level},`)).length;

describe("hsk set data", () => {
  it.each(HSK_SET_LEVELS)("level %s has every CSV row, in order, with word and Pinyin", (level) => {
    const rows = read(level);
    expect(rows.length).toBe(csvCount(level));
    for (const [word, pinyin] of rows) {
      expect(word).toMatch(/^\p{Script=Han}+$/u);
      expect(pinyin).not.toBe("");
    }
  });

  it("starts HSK 1 with the official order and writes optional 儿", () => {
    const words = read("1").map((r) => r[0]);
    expect(words.slice(0, 3)).toEqual(["爱", "爱好", "八"]);
    expect(words).toContain("好玩儿");
  });

  it("keeps a missing Vietnamese meaning empty (never invented)", () => {
    expect(read("2").find((r) => r[0] === "不太")?.[2]).toBe("");
  });

  it.each(HSK_SET_LEVELS)("level %s lines read back in Soạn bài as the same word, Pinyin and meaning", (level) => {
    const rows = read(level);
    const seen = new Set<string>();
    const unique = rows.filter(([w]) => !seen.has(w) && seen.add(w));
    const { entries } = parseEntries(hskSetEntryLines(unique).join("\n"));
    expect(entries.map((e) => e.word)).toEqual(unique.map((r) => r[0]));
    expect(entries.map((e) => e.pinyin)).toEqual(unique.map((r) => r[1]));
    expect(entries.map((e) => e.meaning)).toEqual(unique.map((r) => r[2]));
  });
});

describe("hsk set ranges", () => {
  it("splits a level into lessons of 20", () => {
    expect(hskSetLessonCount(773)).toBe(39);
    expect(hskSetLessonRange(1, 773)).toEqual({ from: 1, to: 20 });
    expect(hskSetLessonRange(39, 773)).toEqual({ from: 761, to: 773 });
  });

  it("clamps and orders a typed range", () => {
    expect(hskSetClampRange(1, 10, 773)).toEqual({ from: 1, to: 10 });
    expect(hskSetClampRange(30, 5, 773)).toEqual({ from: 5, to: 30 });
    expect(hskSetClampRange(700, 900, 773)).toEqual({ from: 700, to: 773 });
    expect(hskSetClampRange(0, 10, 773)).toBeNull();
    expect(hskSetClampRange(1.5, 10, 773)).toBeNull();
  });

  it("picks 1-based inclusive rows", () => {
    const rows: HskSetRow[] = [["一", "yī", "một"], ["二", "èr", "hai"], ["三", "sān", "ba"]];
    expect(hskSetPick(rows, 2, 3).map((r) => r[0])).toEqual(["二", "三"]);
    expect(hskSetEntryLines([["不太", "bù tài", ""]])).toEqual(["不太 bù tài"]);
  });
});
