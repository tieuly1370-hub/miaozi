/** Tải lười dữ liệu cấp HSK 4+ (public/data/hskN.json). HSK 1–3 đã có trong bundle. */
import { ALL_SENTENCES, ALL_WORDS, LESSONS, WORD_BY_ID, type Lesson, type Sentence, type Word } from "./curriculum";
import { HANZI_INFO, type HanziInfo } from "./hanziInfo";
import { COMP_GROUPS } from "./compGroups";
import { CATALOG_MAX_ID, LEVEL_DATA_URL, LESSON_META } from "./catalog";
import { refreshGateIndex } from "../gate";

const loadedLevels = new Set<number>([1, 2, 3]);
const inflight = new Map<number, Promise<void>>();

export function getLesson(id: number): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
export function allLessons(): Lesson[] { return LESSONS; }
export function allWords(): Word[] { return ALL_WORDS; }
export function isLevelLoaded(level: number): boolean { return loadedLevels.has(level); }
export function maxLessonId(): number { return CATALOG_MAX_ID; }

function levelOfId(n: number): number {
  if (n <= 19) return 1;
  if (n <= 34) return 2;
  if (n <= 54) return 3;
  const m = LESSON_META.find((x) => n === x.id);
  if (m) return m.level;
  if (n <= 74) return 4;
  if (n <= 110) return 5;
  if (n <= 203) return 6;
  if (n <= 243) return 7;
  if (n <= 283) return 8;
  if (n <= 323) return 9;
  if (n <= 366) return 10;
  return 0;
}

function ingest(level: number, data: { lessons: Lesson[]; hanziInfo?: Record<string, HanziInfo>; compGroups?: Record<string, string> }) {
  const have = new Set(LESSONS.map((l) => l.id));
  for (const L of data.lessons) {
    if (have.has(L.id)) continue;
    LESSONS.push(L);
    have.add(L.id);
    for (const w of L.words) {
      ALL_WORDS.push(w);
      WORD_BY_ID[w.id] = w;
    }
    for (const s of L.sentences) ALL_SENTENCES.push(s);
  }
  LESSONS.sort((a, b) => a.id - b.id);
  if (data.hanziInfo) for (const [k, v] of Object.entries(data.hanziInfo)) if (!HANZI_INFO[k]) HANZI_INFO[k] = v;
  if (data.compGroups) for (const [k, v] of Object.entries(data.compGroups)) if (!COMP_GROUPS[k]) COMP_GROUPS[k] = v;
  loadedLevels.add(level);
  refreshGateIndex();
}

export async function ensureLevel(level: number): Promise<void> {
  if (loadedLevels.has(level)) return;
  const url = LEVEL_DATA_URL[level];
  if (!url) return;
  const hit = inflight.get(level);
  if (hit) return hit;
  const p = (async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Không tải được dữ liệu HSK " + level);
    ingest(level, await res.json());
  })();
  inflight.set(level, p);
  try { await p; } finally { inflight.delete(level); }
}

export async function ensureLesson(id: number): Promise<Lesson> {
  const lv = levelOfId(id);
  if (lv >= 4) await ensureLevel(lv);
  const L = getLesson(id);
  if (!L) throw new Error("Không có bài " + id);
  return L;
}

export { LESSON_META };
