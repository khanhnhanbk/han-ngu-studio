import { memoJson } from "@/lib/fetchJson";

import { HSK_SET_LEVELS, type HskSetLevel, type HskSetRow } from "./sets";

/** Site path of one level's word set; one small file per level, fetched only when picked. */
export const hskSetFile = (level: HskSetLevel) => `/data/hsk/${level}.json`;

const loaders = new Map(HSK_SET_LEVELS.map((l) => [l, memoJson<HskSetRow[]>(hskSetFile(l))]));

/** Fetch one level's words once (memoised; retried after a failure). */
export function loadHskSet(level: HskSetLevel): Promise<HskSetRow[]> {
  return loaders.get(level)!();
}
