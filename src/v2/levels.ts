/** Các trình độ trong lộ trình. Thêm HSK 3… = thêm một phần tử (id, title, from–to hoặc coming). Không đổi số bài / tiến độ. */

export type Level = { id: string; title: string; from?: number; to?: number; coming?: boolean };

/** Số bài toàn cục: HSK 1 = 1–19, HSK 2 = 20–34, HSK 3 = 35–54, HSK 4 = 55–74, HSK 5 = 75–110, HSK 6 = 111–203, HSK 7–9 phần 1 = 204–243, phần 2 = 244–283, phần 3 = 284–323. Phần còn lại: Sắp có. */
export const LEVELS: Level[] = [
  { id: "hsk1", title: "HSK 1", from: 1, to: 19 },
  { id: "hsk2", title: "HSK 2", from: 20, to: 34 },
  { id: "hsk3", title: "HSK 3", from: 35, to: 54 },
  { id: "hsk4", title: "HSK 4", from: 55, to: 74 },
  { id: "hsk5", title: "HSK 5", from: 75, to: 110 },
  { id: "hsk6", title: "HSK 6", from: 111, to: 203 },
  { id: "hsk7", title: "HSK 7–9 · Phần 1", from: 204, to: 243 },
  { id: "hsk8", title: "HSK 7–9 · Phần 2", from: 244, to: 283 },
  { id: "hsk9", title: "HSK 7–9 · Phần 3", from: 284, to: 323 },
  { id: "hsk79rest", title: "HSK 7–9 · phần còn lại", coming: true },
];

export function levelOf(n: number): Level { return LEVELS.find((l) => l.from && l.to && n >= l.from && n <= l.to) || LEVELS[0]; }
export function levelLessonIds(l: Level): number[] {
  if (!l.from || !l.to) return [];
  return Array.from({ length: l.to - l.from + 1 }, (_, i) => l.from! + i);
}
/** Số bài trong cấp (HSK 2 bài 1 = id 20). */
export function lessonNo(n: number): number { const l = levelOf(n); return n - (l.from || 1) + 1; }
export function lessonLabel(n: number): string { return `${levelOf(n).title} · Bài ${lessonNo(n)}`; }

const LS = "miaozi-level-open";
function readOpen(): Record<string, boolean> {
  try { return JSON.parse(localStorage.getItem(LS) || "{}") || {}; } catch { return {}; }
}
/** Mặc định: xổ nếu trình độ chưa xong. Đã bấm thì nhớ trạng thái. */
export function levelOpen(id: string, finished: boolean): boolean {
  const rec = readOpen();
  if (id in rec) return !!rec[id];
  return !finished;
}
export function setLevelOpen(id: string, open: boolean) {
  const rec = readOpen();
  rec[id] = open;
  try { localStorage.setItem(LS, JSON.stringify(rec)); } catch { /* */ }
}

/** Số cấp từ id "hskN". Cấp có file tải lười khi from >= 55. */
export function levelNum(l: { id: string }): number {
  const m = /^hsk(\d+)$/.exec(l.id);
  return m ? Number(m[1]) : 0;
}
