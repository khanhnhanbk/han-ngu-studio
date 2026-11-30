import { MAX_WORDS } from "./buildDeck";

export type PickResult = {
  /** The new word list (current words first, then the added ones). */
  words: string[];
  added: number;
  /** Left out because they are marked known in Đọc hiểu. */
  known: number;
  /** Already in the list. */
  already: number;
  /** Left out because the list would pass MAX_WORDS. */
  overLimit: number;
};

/**
 * Add `candidates` to `current` (all Simplified), skipping words already
 * there, words in `known` when `skipKnown`, and anything past `max`.
 */
export function addWords(
  current: readonly string[],
  candidates: readonly string[],
  known: Readonly<Record<string, unknown>>,
  skipKnown: boolean,
  max = MAX_WORDS,
): PickResult {
  const words = [...current];
  const seen = new Set(current);
  const result = { added: 0, known: 0, already: 0, overLimit: 0 };
  for (const word of candidates) {
    if (seen.has(word)) result.already++;
    else if (skipKnown && Object.hasOwn(known, word)) result.known++;
    else if (words.length >= max) result.overLimit++;
    else {
      words.push(word);
      seen.add(word);
      result.added++;
    }
  }
  return { words, ...result };
}
