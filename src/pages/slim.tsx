/** v2.4 — bản gọn: Bài học (HSK 1/2/3 → bài → màn Viết) và Kiểm tra (chỉ bài đã học xong). */
import { useEffect, useState } from "preact/hooks";
import { ensureLevel, getLesson, isLevelLoaded } from "../data/lessonsRepo";
import { getState } from "../store";
import { Card, cls, go } from "../ui";
import { LEVELS, levelLessonIds, levelOpen, setLevelOpen, lessonNo, levelNum } from "../v2/levels";
import { LEVEL_DATA_URL } from "../data/catalog";
import { isLessonCompleted } from "../v2/state2";
import { readGuidedCourse, type GuidedLessonRecord } from "../guidedCourse";

export function LevelsHome() {
  const [, bump] = useState(0);
  const [guided, setGuided] = useState<Record<string, GuidedLessonRecord>>({});
  useEffect(() => { let live = true; void readGuidedCourse().then((v) => { if (live) setGuided(v.lessons); }).catch(() => {}); return () => { live = false; }; }, []);
  const s = getState();
  return (
    <div class="stack slim-levels" data-testid="levels-home">
      {LEVELS.map((lv) => {
        if (lv.coming) return (
          <Card key={lv.id} class="level-card is-coming"><div class="level-head" data-testid={"level-" + lv.id}><b class="h3">{lv.title}</b><span class="chip">Sắp có</span></div></Card>
        );
        const ids = levelLessonIds(lv);
        const done = ids.filter(isLessonCompleted).length;
        const open = levelOpen(lv.id, done >= ids.length);
        const ln = levelNum(lv);
        const lazy = !!LEVEL_DATA_URL[ln];
        if (open && lazy && !isLevelLoaded(ln)) {
          void ensureLevel(ln).then(() => bump((n) => n + 1)).catch(() => {});
        }
        return (
          <Card key={lv.id} class="level-card">
            <button class="level-head" data-testid={"level-" + lv.id} aria-expanded={open} onClick={() => { setLevelOpen(lv.id, !open); bump((n) => n + 1); }}>
              <b class="h3">{lv.title}</b>
              <span class="tiny">{ids.length} bài · đã xong {done}</span>
              <span class="chev">{open ? "▾" : "▸"}</span>
            </button>
            {open && lazy && !isLevelLoaded(ln) && (
              <p class="muted small" data-testid="level-loading">Đang tải {lv.title}…</p>
            )}
            {open && (!lazy || isLevelLoaded(ln)) && (
              <div class="lesson-rows">
                {ids.map((n) => {
                  const L = getLesson(n);
                  if (!L) return null;
                  const wd = L.words.filter((w) => s.v2.write.done[w.id]).length;
                  const c = isLessonCompleted(n);
                  const guidedRecord = ln === 1 ? guided[String(n)] : undefined;
                  const rowStatus = guidedRecord?.status === "studied"
                    ? `Đã học · ${guidedRecord.skillsPending.length} kỹ năng cần ôn`
                    : guidedRecord?.status === "started" ? "Đang học dở · tiếp tục"
                    : c ? "✓ Đã luyện viết" : `${wd}/${L.words.length} từ đã viết`;
                  return (
                    <button key={n} class={cls("lesson-row", ((guidedRecord?.status === "studied") || (!guidedRecord && c)) && "is-done")} data-testid="lesson-row" onClick={() => go(ln === 1 ? "/class/" + n : "/write/" + n)}>
                      <span class="lr-no">{lessonNo(n)}</span>
                      <span class="lr-title"><b>{L.titleVi || L.titleZh}</b>{L.titleZh && !/^第/.test(L.titleZh) && <span class="tiny hanzi">{L.titleZh}</span>}</span>
                      <span class="lr-meta tiny">{rowStatus}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}

