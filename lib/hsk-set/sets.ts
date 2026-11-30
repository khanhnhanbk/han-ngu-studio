import { entryLine } from "@/lib/lesson/paste";

/**
 * Ready-made HSK 3.0 word sets ("Bộ từ HSK 3.0 làm sẵn"): every level of the
 * official list (1–6 for teachers; 7-9 kept for the Anki picker it replaced), in its order (public/data/hsk/<level>.json, built by
 * scripts/build-data.mjs from vocab_hsk30.csv). "Bài n" is a fixed chunk of
 * HSK_SET_LESSON_SIZE words (owner decision 2026-11-30: textbook lessons are
 * copyrighted, HSK 3.0 itself has no lessons).
 */
export type HskSetRow = readonly [word: string, pinyin: string, meaning: string];

/** As vocab_hsk30.csv writes them; must match HSK_SET_LEVELS in scripts/build-data.mjs. */
export const HSK_SET_LEVELS = ["1", "2", "3", "4", "5", "6", "7-9"] as const;
export type HskSetLevel = (typeof HSK_SET_LEVELS)[number];

export const HSK_SET_LESSON_SIZE = 20;

/** How many "bài" a level of `total` words has (the last one may be shorter). */
export function hskSetLessonCount(total: number): number {
  return Math.ceil(Math.max(0, total) / HSK_SET_LESSON_SIZE);
}

/** 1-based inclusive word range of "Bài n" in a level of `total` words. */
export function hskSetLessonRange(lesson: number, total: number): { from: number; to: number } {
  const from = (lesson - 1) * HSK_SET_LESSON_SIZE + 1;
  return { from, to: Math.min(total, lesson * HSK_SET_LESSON_SIZE) };
}

/**
 * A range the teacher typed (1-based, inclusive), clamped to 1…total and put in
 * order; null when either end is not a positive whole number or total is 0.
 */
export function hskSetClampRange(from: number, to: number, total: number): { from: number; to: number } | null {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < 1 || total < 1) return null;
  const a = Math.min(Math.min(from, to), total);
  const b = Math.min(Math.max(from, to), total);
  return { from: a, to: b };
}

/** Rows from…to (1-based, inclusive). */
export function hskSetPick(rows: readonly HskSetRow[], from: number, to: number): HskSetRow[] {
  return rows.slice(from - 1, to);
}

/** Rows as Soạn bài word lines ("学习 xuéxí – học"); a missing meaning stays out. */
export function hskSetEntryLines(rows: readonly HskSetRow[]): string[] {
  return rows.map(([word, pinyin, meaning]) => entryLine({ word, pinyin, meaning }));
}
