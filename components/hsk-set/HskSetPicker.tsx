"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";

import { confirmDownload } from "@/lib/data/budget";
import { hskSetFile, loadHskSet } from "@/lib/hsk-set/load";
import {
  HSK_SET_LEVELS,
  HSK_SET_LESSON_SIZE,
  hskSetClampRange,
  hskSetLessonCount,
  hskSetLessonRange,
  hskSetPick,
  type HskSetLevel,
  type HskSetRow,
} from "@/lib/hsk-set/sets";
import { useDictionary } from "@/lib/i18n/useLocale";
import { useConverter } from "@/lib/script/useScript";

/** What the teacher picked and where it comes from. */
export type HskSetPick = {
  /** Simplified, as in the data (for pipelines that work on Simplified). */
  rows: HskSetRow[];
  /** The same rows with the word in the script shown (Giản/Phồn switch). */
  shown: HskSetRow[];
  level: HskSetLevel;
  from: number;
  to: number;
  /** "Bài n" when the range is exactly one lesson, else null. */
  lesson: number | null;
};

type Props = {
  /** "append": Soạn bài adds to its list; "replace": a tool's word box is replaced. */
  mode: "append" | "replace";
  onPick: (pick: HskSetPick) => void;
  /** Extra options shown above the button (Anki: skip known words). */
  children?: ReactNode;
  /** A result line from the tool, shown under the button. */
  status?: string;
};

const PREVIEW_WORDS = 12;

/**
 * "Lấy từ bộ HSK 3.0": the one shared picker for every tool that takes a word
 * list (Soạn bài, Anki, Trắc nghiệm, Phiếu tập viết). Level → "Bài n"
 * (HSK_SET_LESSON_SIZE words) or a typed range → the words go to `onPick`.
 * A level's file is fetched only when that level is chosen.
 */
export function HskSetPicker({ mode, onPick, children, status: toolStatus }: Props) {
  const dict = useDictionary();
  const t = dict.hskSet;
  const { conv } = useConverter();
  const [level, setLevel] = useState<HskSetLevel | null>(null);
  const [rows, setRows] = useState<HskSetRow[] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "failed" | "declined">("idle");
  const [fromText, setFromText] = useState("1");
  const [toText, setToText] = useState(String(HSK_SET_LESSON_SIZE));

  useEffect(() => {
    if (level === null) return;
    let live = true;
    setRows(null);
    setStatus("loading");
    void (async () => {
      try {
        if (!(await confirmDownload([hskSetFile(level)]))) {
          if (live) setStatus("declined");
          return;
        }
        const data = await loadHskSet(level);
        if (!live) return;
        setRows(data);
        setStatus("idle");
      } catch {
        if (live) setStatus("failed");
      }
    })();
    return () => {
      live = false;
    };
  }, [level]);

  const total = rows?.length ?? 0;
  const range = hskSetClampRange(Number(fromText), Number(toText), total);
  const pickFrom = range?.from ?? 0;
  const pickTo = range?.to ?? 0;
  const picked = useMemo(() => (rows && pickFrom ? hskSetPick(rows, pickFrom, pickTo) : []), [rows, pickFrom, pickTo]);
  const lessons = hskSetLessonCount(total);
  const lesson =
    range && (range.from - 1) % HSK_SET_LESSON_SIZE === 0 && hskSetLessonRange((range.from - 1) / HSK_SET_LESSON_SIZE + 1, total).to === range.to
      ? (range.from - 1) / HSK_SET_LESSON_SIZE + 1
      : null;
  const blank = picked.filter((r) => !r[2]).length;

  function chooseLesson(value: string) {
    const n = Number(value);
    if (!n) return;
    const r = hskSetLessonRange(n, total);
    setFromText(String(r.from));
    setToText(String(r.to));
  }

  function chooseLevel(l: HskSetLevel) {
    if (l === level) return;
    setLevel(l);
    setFromText("1");
    setToText(String(HSK_SET_LESSON_SIZE));
  }

  function submit() {
    if (!level || !range || picked.length === 0) return;
    onPick({
      rows: picked,
      shown: picked.map(([w, p, m]) => [conv.toShown(w), p, m] as const),
      level,
      from: range.from,
      to: range.to,
      lesson,
    });
  }

  const input =
    "w-20 rounded-lg border border-ink-900/10 bg-surface px-2 py-2 text-center focus:outline-none focus:ring-2 focus:ring-brand-500";

  return (
    <details className="group rounded-xl border border-ink-900/10 bg-surface p-4" data-hsk-set>
      <summary className="flex cursor-pointer list-none items-start gap-3 marker:hidden">
        <span aria-hidden className="mt-0.5 text-brand-ink transition-transform group-open:rotate-90">
          ▸
        </span>
        <span className="min-w-0">
          <span className="block font-medium text-ink-900">{t.title}</span>
          <span className="block text-sm text-ink-700">{t.hint}</span>
        </span>
      </summary>

      <div className="mt-4 flex flex-col gap-4">
        <div>
          <span className="text-sm font-medium text-ink-900">{t.level}</span>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap">
            {HSK_SET_LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={level === l}
                className={`whitespace-nowrap rounded-lg border px-1 py-2 text-sm font-semibold sm:px-4 ${
                  level === l
                    ? "border-brand-600 bg-brand-600 text-on-brand"
                    : "border-ink-900/10 bg-surface text-ink-900 hover:border-brand-400"
                }`}
                onClick={() => chooseLevel(l)}
              >
                HSK {l}
              </button>
            ))}
          </div>
        </div>

        {status === "loading" && <p className="text-sm text-ink-700">{t.loading}</p>}
        {status === "failed" && <p className="text-sm text-red-600">{t.loadFailed}</p>}
        {status === "declined" && <p className="text-sm text-ink-700">{dict.download.declined}</p>}

        {rows && level && (
          <>
            <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
              <label className="flex min-w-0 flex-col gap-1 text-sm">
                <span className="font-medium text-ink-900">{t.lesson}</span>
                <select
                  className="rounded-lg border border-ink-900/10 bg-surface px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  value={lesson ?? ""}
                  onChange={(e) => chooseLesson(e.target.value)}
                >
                  {lesson === null && <option value="">{t.custom}</option>}
                  {Array.from({ length: lessons }, (_, i) => {
                    const r = hskSetLessonRange(i + 1, total);
                    return (
                      <option key={i} value={i + 1}>
                        {t.lessonOption
                          .replace("{n}", String(i + 1))
                          .replace("{from}", String(r.from))
                          .replace("{to}", String(r.to))}
                      </option>
                    );
                  })}
                </select>
              </label>
              <div className="flex items-end gap-2 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-ink-900">{t.from}</span>
                  <input
                    className={input}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={total}
                    value={fromText}
                    onChange={(e) => setFromText(e.target.value)}
                  />
                </label>
                <span className="pb-2 text-ink-700">–</span>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-ink-900">{t.to}</span>
                  <input
                    className={input}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={total}
                    value={toText}
                    onChange={(e) => setToText(e.target.value)}
                  />
                </label>
                <span className="pb-2 text-ink-500">/ {total}</span>
              </div>
            </div>

            {range ? (
              <p className="text-sm text-ink-700">
                <span className="font-medium text-ink-900">{t.count.replace("{n}", String(picked.length))}</span>{" "}
                <span className="hanzi text-base">
                  {picked
                    .slice(0, PREVIEW_WORDS)
                    .map((r) => conv.toShown(r[0]))
                    .join("、")}
                  {picked.length > PREVIEW_WORDS ? "…" : ""}
                </span>
              </p>
            ) : (
              <p className="text-sm text-red-600">{t.badRange.replace("{total}", String(total))}</p>
            )}
            {blank > 0 && <p className="text-sm text-ink-700">{t.noMeaning.replace("{n}", String(blank))}</p>}

            {children}

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-primary px-4 py-2" disabled={!range} onClick={submit}>
                {mode === "append" ? t.add : t.use}
              </button>
              <p className="text-xs text-ink-700">{mode === "append" ? t.editNote : t.replaceNote}</p>
            </div>
            {toolStatus && (
              <p className="text-sm text-ink-700" aria-live="polite">
                {toolStatus}
              </p>
            )}
          </>
        )}

        <p className="text-xs text-ink-500">{t.source}</p>
      </div>
    </details>
  );
}
