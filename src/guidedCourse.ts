import * as db from "./db";
import type { Stroke } from "./store";

const KEY = "guidedCourse";
const STORE_VERSION = 1;

export type LessonSkill = "listen" | "read" | "speak" | "write";
export type GuidedStage = "teacher" | "audio" | "read" | "speak" | "write" | "finish";
export type GuidedLessonRecord = {
  lessonId: number;
  syllabus_version: "HSK_3_0";
  source_url: string;
  license_status: "unknown";
  content_version: "legacy-curriculum-2.13.0";
  verification_status: "pending";
  verified_on: null;
  status: "started" | "studied";
  stage: GuidedStage;
  skillsPracticed: LessonSkill[];
  skillsPending: LessonSkill[];
  copyStrokes: Stroke[];
  recallStrokes: Stroke[];
  writePhase: "copy" | "recall";
  updatedAt: number;
  startedAt: number;
  completedAt?: number;
};
export type GuidedCourseStore = { schemaVersion: 1; lessons: Record<string, GuidedLessonRecord> };

const EMPTY: GuidedCourseStore = { schemaVersion: STORE_VERSION, lessons: {} };
const SKILLS: LessonSkill[] = ["listen", "read", "speak", "write"];

function validStore(value: unknown): value is GuidedCourseStore {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<GuidedCourseStore>;
  return v.schemaVersion === STORE_VERSION && !!v.lessons && typeof v.lessons === "object" && !Array.isArray(v.lessons);
}

export async function readGuidedCourse(): Promise<GuidedCourseStore> {
  const stored = await db.get<unknown>(KEY);
  if (stored === undefined) return EMPTY;
  if (!validStore(stored)) throw new Error("Dữ liệu bài học có phiên bản không hỗ trợ. Đã giữ nguyên dữ liệu để tránh ghi đè.");
  return stored;
}

function safeStrokes(strokes: Stroke[] | undefined): Stroke[] {
  if (!Array.isArray(strokes)) return [];
  return strokes.slice(-40).map((s) => ({
    ...s,
    pts: Array.isArray(s.pts) ? s.pts.slice(-240) : [],
  }));
}

export async function updateGuidedLesson(
  lessonId: number,
  patch: Partial<Omit<GuidedLessonRecord, "lessonId" | "syllabus_version" | "source_url" | "license_status" | "content_version" | "verification_status" | "verified_on">>,
): Promise<GuidedLessonRecord> {
  const store = await readGuidedCourse();
  const key = String(lessonId);
  const old = store.lessons[key];
  const now = Date.now();
  const base: GuidedLessonRecord = old || {
    lessonId,
    syllabus_version: "HSK_3_0",
    source_url: `https://nhaihsk.com/vocab/hsk1/lesson-${lessonId}`,
    license_status: "unknown",
    content_version: "legacy-curriculum-2.13.0",
    verification_status: "pending",
    verified_on: null,
    status: "started",
    stage: "teacher",
    skillsPracticed: [],
    skillsPending: SKILLS,
    copyStrokes: [],
    recallStrokes: [],
    writePhase: "copy",
    updatedAt: now,
    startedAt: now,
  };
  const nextRecord: GuidedLessonRecord = {
    ...base,
    ...patch,
    copyStrokes: safeStrokes(patch.copyStrokes ?? base.copyStrokes),
    recallStrokes: safeStrokes(patch.recallStrokes ?? base.recallStrokes),
    lessonId,
    updatedAt: now,
  };
  await db.set<GuidedCourseStore>(KEY, { ...store, lessons: { ...store.lessons, [key]: nextRecord } });
  return nextRecord;
}
