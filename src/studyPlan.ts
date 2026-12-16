import * as db from "./db.ts";

export const STUDY_PLAN_KEY = "studyPlan";
export const STUDY_PLAN_SCHEMA_VERSION = 1;

export const STUDY_DAYS = [
  { id: 1, name: "Thứ Hai", short: "T2" },
  { id: 2, name: "Thứ Ba", short: "T3" },
  { id: 3, name: "Thứ Tư", short: "T4" },
  { id: 4, name: "Thứ Năm", short: "T5" },
  { id: 5, name: "Thứ Sáu", short: "T6" },
  { id: 6, name: "Thứ Bảy", short: "T7" },
  { id: 0, name: "Chủ Nhật", short: "CN" },
] as const;

export type StudySkill = "listen" | "speak" | "read" | "write" | "pronunciation" | "characters" | "grammar";
export type StudyStatus = "scheduled" | "completed" | "partial" | "missed" | "rescheduled" | "skipped";
export type StudyEnergy = "low" | "medium" | "high";

export interface StudyTemplate {
  id: string;
  day: number;
  minutes: number;
  time: string;
  title: string;
  objective: string;
  useCase: string;
  skills: StudySkill[];
  breakMinutes?: number;
}

export interface StudySession {
  id: string;
  templateId: string | null;
  date: string;
  targetMinutes: number;
  actualMinutes: number | null;
  plannedStartTime: string;
  title: string;
  objective: string;
  useCase: string;
  skills: StudySkill[];
  practicedSkills: StudySkill[];
  status: StudyStatus;
  kind: "regular" | "makeup";
  makeupMode?: "backup" | "carryover";
  originSessionId: string | null;
  breakMinutes: number;
  syllabus_version: "HSK_3.0";
  source_id: string | null;
  license_status: "not-loaded" | "verified";
  content_version: string | null;
  verification_status: "not-loaded" | "verified";
  verified_at: string | null;
  createdAt: string;
  missedAt?: string;
  skippedAt?: string;
  recordedAt?: string;
  rescheduledTo?: string;
}

export interface StudyPlan {
  schemaVersion: number;
  goal: {
    syllabus_version: "HSK_3.0";
    targetLevel: number;
    durationMonths: number;
    startingLevel: string;
    baselineStatus: "awaiting-assessment" | "self-adjusted-after-assessment";
    startDate: string;
  };
  preferences: {
    makeupEnabled: boolean;
    backupDays: number[];
    maxMakeupsPerWeek: number;
    availableMinutes: 15 | 30 | 45;
    energy: StudyEnergy;
  };
  templates: StudyTemplate[];
  sessions: StudySession[];
}

export interface StudyPlanLoad {
  plan: StudyPlan | null;
  error?: string;
  readOnly: boolean;
}

export const DEFAULT_STUDY_TEMPLATES: StudyTemplate[] = [
  {
    id: "mon-tones", day: 1, minutes: 30, time: "",
    title: "Từ mới, nghe và phân biệt thanh điệu / âm ghép",
    objective: "Luyện một phần nội dung đã có nguồn và được xác minh; nghe phân biệt rồi nhắc lại.",
    useCase: "Nhận ra âm và thanh trong từ/câu thuộc nội dung đang học.",
    skills: ["listen", "pronunciation"],
  },
  {
    id: "tue-listen-speak", day: 2, minutes: 30, time: "",
    title: "Nghe chủ động, nghe lặp và luyện nói",
    objective: "Nghe có mục tiêu, sau đó nói lại phần vừa nghe nếu đã có mẫu được xác minh.",
    useCase: "Theo dõi ý chính trong hội thoại ngắn theo trình độ.",
    skills: ["listen", "speak"],
  },
  {
    id: "thu-read", day: 4, minutes: 30, time: "",
    title: "Ngữ pháp và đọc; Pinyin tùy chọn",
    objective: "Đọc nội dung ngắn đã được duyệt; bật/tắt Pinyin theo mức độ thoải mái.",
    useCase: "Đọc hội thoại hoặc thông tin ngắn trong tình huống đời thường.",
    skills: ["read", "grammar"],
  },
  {
    id: "fri-write", day: 5, minutes: 30, time: "",
    title: "Nhớ mặt chữ, viết từ/câu từ trí nhớ và ôn cách quãng",
    objective: "Tự gọi lại rồi viết phần đã học; chỉ luyện lại lỗi cụ thể, không chép máy móc.",
    useCase: "Viết lại câu ngắn trong ngữ cảnh đã luyện.",
    skills: ["write", "characters"],
  },
  {
    id: "sat-focused", day: 6, minutes: 120, time: "",
    title: "Buổi tập trung · luyện các kỹ năng và tổng kết",
    objective: "Chia thành hai phần 60 phút, nghỉ 15 phút giữa buổi; tổng kết điểm cần ôn.",
    useCase: "Luyện nội dung đã học theo một tình huống giao tiếp.",
    skills: ["listen", "speak", "read", "write"],
    breakMinutes: 15,
  },
];

export const STUDY_STAGES = [
  { start: 1, end: 6, title: "Nền tảng và đánh giá đầu vào", detail: "Củng cố Pinyin, thanh điệu, âm ghép, chữ Hán và hướng tới HSK 3.0 cấp 1." },
  { start: 7, end: 12, title: "HSK 3.0 cấp 2", detail: "Mở rộng câu và hội thoại thường ngày." },
  { start: 13, end: 21, title: "HSK 3.0 cấp 3", detail: "Nghe/đọc đoạn ngắn, viết câu và đoạn ngắn, hội thoại theo tình huống." },
  { start: 22, end: 30, title: "HSK 3.0 cấp 4", detail: "Tăng dần độ dài nghe/đọc, viết có liên kết và giao tiếp thực tế." },
  { start: 31, end: 33, title: "Củng cố kỹ năng yếu", detail: "Luyện có mục tiêu theo kết quả thực tế, không dự báo chắc chắn điểm thi." },
  { start: 34, end: 36, title: "Đánh giá mức sẵn sàng", detail: "Dùng bài thử chỉ khi syllabus, nguồn và phiên bản nội dung đã được xác minh." },
];

export const STUDY_SKILL_NAMES: Record<StudySkill, string> = {
  listen: "Nghe", speak: "Nói", read: "Đọc", write: "Viết",
  pronunciation: "Thanh điệu / âm ghép", characters: "Nhớ chữ", grammar: "Ngữ pháp",
};

export const STUDY_STATUS_NAMES: Record<StudyStatus, string> = {
  scheduled: "Đã lên lịch", completed: "Đã hoàn thành", partial: "Một phần",
  missed: "Lỡ buổi", rescheduled: "Đã dời", skipped: "Bỏ qua có chủ đích",
};

export function localDateString(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dateFromString(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addStudyDays(value: string, days: number): string {
  const date = dateFromString(value);
  date.setDate(date.getDate() + days);
  return localDateString(date);
}

export function studyMondayOf(value: string): string {
  const date = dateFromString(value);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return localDateString(date);
}

export function studyWeekStart(today = localDateString(), offset = 0): string {
  return addStudyDays(studyMondayOf(today), offset * 7);
}

export function studyWeekday(value: string): number {
  return dateFromString(value).getDay();
}

export function defaultStudyPlan(today = localDateString()): StudyPlan {
  return {
    schemaVersion: STUDY_PLAN_SCHEMA_VERSION,
    goal: {
      syllabus_version: "HSK_3.0", targetLevel: 4, durationMonths: 36,
      startingLevel: "beginner", baselineStatus: "awaiting-assessment", startDate: today,
    },
    preferences: {
      makeupEnabled: true, backupDays: [3, 0], maxMakeupsPerWeek: 2,
      availableMinutes: 30, energy: "medium",
    },
    templates: DEFAULT_STUDY_TEMPLATES.map((item) => ({ ...item, skills: [...item.skills] })),
    sessions: [],
  };
}

function sessionFromTemplate(template: StudyTemplate, date: string, plan: StudyPlan): StudySession {
  return {
    id: `${date}:${template.id}`, templateId: template.id, date,
    targetMinutes: Number(template.minutes), actualMinutes: null,
    plannedStartTime: template.time || "", title: template.title,
    objective: template.objective, useCase: template.useCase,
    skills: [...template.skills], practicedSkills: [], status: "scheduled",
    kind: "regular", originSessionId: null, breakMinutes: Number(template.breakMinutes || 0),
    syllabus_version: plan.goal.syllabus_version, source_id: null,
    license_status: "not-loaded", content_version: null,
    verification_status: "not-loaded", verified_at: null,
    createdAt: new Date().toISOString(),
  };
}

/** Create only the displayed/current or future week; never invent a backlog for old weeks. */
export function ensureStudyWeek(plan: StudyPlan, weekStart: string, today = localDateString()): boolean {
  const start = studyMondayOf(weekStart);
  if (start < studyMondayOf(today)) return false;
  let changed = false;
  for (let i = 0; i < 7; i++) {
    const date = addStudyDays(start, i);
    for (const template of plan.templates.filter((item) => item.day === studyWeekday(date))) {
      const id = `${date}:${template.id}`;
      if (!plan.sessions.some((session) => session.id === id)) {
        plan.sessions.push(sessionFromTemplate(template, date, plan));
        changed = true;
      }
    }
  }
  for (const session of plan.sessions) {
    if (session.status === "scheduled" && session.date < today) {
      session.status = "missed";
      session.missedAt = new Date().toISOString();
      changed = true;
    }
  }
  return changed;
}

export function sessionsInStudyWeek(plan: StudyPlan, weekStart: string): StudySession[] {
  const start = studyMondayOf(weekStart);
  const end = addStudyDays(start, 6);
  return plan.sessions.filter((session) => session.date >= start && session.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.plannedStartTime || "").localeCompare(b.plannedStartTime || ""));
}

export function studySessionById(plan: StudyPlan, id: string): StudySession | undefined {
  return plan.sessions.find((session) => session.id === id);
}

export function studyPlannedMinutes(sessions: StudySession[]): number {
  const replaced = new Set(sessions.filter((session) => session.kind === "makeup").map((session) => session.originSessionId));
  return sessions.filter((session) => session.status !== "skipped" && session.status !== "rescheduled" && !replaced.has(session.id))
    .reduce((sum, session) => sum + session.targetMinutes, 0);
}

export function studyActualMinutes(sessions: StudySession[]): number {
  return sessions.filter((session) => session.status === "completed" || session.status === "partial")
    .reduce((sum, session) => sum + Number(session.actualMinutes || 0), 0);
}

export function backupDatesForStudyWeek(
  plan: StudyPlan, weekStart: string, today = localDateString(), exceptSessionId?: string,
): string[] {
  if (!plan.preferences.makeupEnabled) return [];
  const start = studyMondayOf(weekStart);
  const weekSessions = sessionsInStudyWeek(plan, start);
  const makeups = weekSessions.filter((session) => session.kind === "makeup" && session.id !== exceptSessionId);
  if (makeups.length >= plan.preferences.maxMakeupsPerWeek) return [];
  const used = new Set(makeups.map((session) => session.date));
  return plan.preferences.backupDays.map((day) => addStudyDays(start, (day + 6) % 7))
    .filter((date) => date >= today && !used.has(date));
}

export function createStudyMakeup(
  plan: StudyPlan, originId: string, date: string, mode: "backup" | "carryover" = "backup", today = localDateString(),
): StudySession | null {
  const origin = studySessionById(plan, originId);
  if (!origin || origin.kind !== "regular" || origin.status !== "missed" || origin.date > today) return null;
  if (plan.sessions.some((session) => session.originSessionId === origin.id)) return null;
  if (!plan.preferences.makeupEnabled || !plan.preferences.backupDays.includes(studyWeekday(date)) || date < today) return null;
  ensureStudyWeek(plan, studyMondayOf(date), today);
  const destination = sessionsInStudyWeek(plan, date);
  if (destination.filter((session) => session.kind === "makeup").length >= plan.preferences.maxMakeupsPerWeek) return null;
  if (destination.some((session) => session.kind === "makeup" && session.date === date)) return null;
  const makeup: StudySession = {
    ...origin,
    id: `makeup-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    templateId: null, date, targetMinutes: Math.min(30, origin.targetMinutes), actualMinutes: null,
    plannedStartTime: "", title: `Học bù · ${origin.title}`,
    objective: origin.objective || "Ôn phần trọng tâm của buổi gốc.",
    useCase: origin.useCase || "Tiếp tục đúng mục tiêu của buổi gốc.",
    skills: [...origin.skills], practicedSkills: [], status: "scheduled", kind: "makeup",
    makeupMode: mode, originSessionId: origin.id, breakMinutes: 0,
    createdAt: new Date().toISOString(), missedAt: undefined, skippedAt: undefined, recordedAt: undefined,
  };
  origin.status = "rescheduled";
  origin.rescheduledTo = date;
  plan.sessions.push(makeup);
  return makeup;
}

export function moveStudyMakeup(
  plan: StudyPlan, id: string, date: string, minutes: number, time: string, today = localDateString(),
): boolean {
  const session = studySessionById(plan, id);
  if (!session || session.kind !== "makeup" || session.status !== "scheduled") return false;
  if (!plan.preferences.backupDays.includes(studyWeekday(date)) || date < today || minutes < 1 || minutes > 30) return false;
  ensureStudyWeek(plan, studyMondayOf(date), today);
  const destination = sessionsInStudyWeek(plan, date).filter((item) => item.id !== id && item.kind === "makeup");
  if (destination.length >= plan.preferences.maxMakeupsPerWeek || destination.some((item) => item.date === date)) return false;
  session.date = date;
  session.targetMinutes = minutes;
  session.plannedStartTime = time;
  const origin = studySessionById(plan, session.originSessionId || "");
  if (origin) origin.rescheduledTo = date;
  return true;
}

export function markStudyMissed(plan: StudyPlan, id: string, today = localDateString()): boolean {
  const session = studySessionById(plan, id);
  if (!session || session.status !== "scheduled" || session.date > today) return false;
  session.status = "missed";
  session.missedAt = new Date().toISOString();
  return true;
}

export function skipStudySession(plan: StudyPlan, id: string): boolean {
  const session = studySessionById(plan, id);
  if (!session || !["missed", "scheduled"].includes(session.status)) return false;
  session.status = "skipped";
  session.skippedAt = new Date().toISOString();
  return true;
}

export function recordStudySession(
  plan: StudyPlan, id: string, actualMinutes: number, practicedSkills: StudySkill[],
): boolean {
  const session = studySessionById(plan, id);
  const max = session?.kind === "makeup" ? 30 : 300;
  if (!session || !["scheduled", "completed", "partial"].includes(session.status) || !Number.isFinite(actualMinutes) || actualMinutes < 1 || actualMinutes > max) return false;
  session.actualMinutes = Math.round(actualMinutes);
  session.practicedSkills = [...new Set(practicedSkills.filter((skill) => session.skills.includes(skill)))];
  session.status = session.actualMinutes >= session.targetMinutes ? "completed" : "partial";
  session.recordedAt = new Date().toISOString();
  return true;
}

export function replaceStudySchedule(
  plan: StudyPlan, templates: StudyTemplate[], backupDays: number[], makeupEnabled: boolean, today = localDateString(),
): void {
  const nextMonday = addStudyDays(studyMondayOf(today), 7);
  plan.templates = templates.map((template) => ({ ...template, skills: [...template.skills] }));
  plan.preferences.backupDays = [...new Set(backupDays)];
  plan.preferences.makeupEnabled = makeupEnabled;
  plan.sessions = plan.sessions.filter((session) =>
    !(session.kind === "regular" && session.status === "scheduled" && session.date >= nextMonday && session.actualMinutes === null));
}

export function currentStudyStageMonth(plan: StudyPlan, today = localDateString()): number {
  const start = dateFromString(plan.goal.startDate);
  const current = dateFromString(today);
  return Math.max(1, Math.min(plan.goal.durationMonths,
    (current.getFullYear() - start.getFullYear()) * 12 + current.getMonth() - start.getMonth() + 1));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function decodeStudyPlan(value: unknown): StudyPlanLoad {
  if (!isObject(value)) return { plan: null, error: "Dữ liệu lịch không đúng định dạng. Dữ liệu cũ vẫn được giữ nguyên.", readOnly: true };
  if (value.schemaVersion !== STUDY_PLAN_SCHEMA_VERSION) {
    return { plan: null, error: "Phiên bản dữ liệu lịch chưa được hỗ trợ. Dữ liệu cũ vẫn được giữ nguyên; hãy xuất JSON từ Cài đặt trước khi đổi thiết bị.", readOnly: true };
  }
  if (!isObject(value.goal) || !isObject(value.preferences) || !Array.isArray(value.templates) || !Array.isArray(value.sessions)) {
    return { plan: null, error: "Dữ liệu lịch bị thiếu trường bắt buộc. Dữ liệu gốc không bị ghi đè.", readOnly: true };
  }
  const base = defaultStudyPlan();
  const plan: StudyPlan = {
    ...base,
    ...value,
    goal: { ...base.goal, ...value.goal, syllabus_version: "HSK_3.0" },
    preferences: { ...base.preferences, ...value.preferences },
    templates: value.templates as StudyTemplate[],
    sessions: value.sessions as StudySession[],
  } as StudyPlan;
  if (plan.templates.some((template) => !isObject(template) || typeof template.id !== "string" || !Number.isFinite(template.day) || !Number.isFinite(template.minutes)) ||
      plan.sessions.some((session) => !isObject(session) || typeof session.id !== "string" || typeof session.date !== "string" || !session.status)) {
    return { plan: null, error: "Dữ liệu lịch bị lỗi. Dữ liệu gốc không bị ghi đè.", readOnly: true };
  }
  return { plan, readOnly: false };
}

export async function loadStudyPlan(today = localDateString()): Promise<StudyPlanLoad> {
  try {
    const stored = await db.get<unknown>(STUDY_PLAN_KEY);
    if (stored === undefined) {
      const plan = defaultStudyPlan(today);
      ensureStudyWeek(plan, studyWeekStart(today), today);
      await db.set(STUDY_PLAN_KEY, plan);
      return { plan, readOnly: false };
    }
    const loaded = decodeStudyPlan(stored);
    if (!loaded.plan) return loaded;
    if (ensureStudyWeek(loaded.plan, studyWeekStart(today), today)) await saveStudyPlan(loaded.plan);
    return loaded;
  } catch {
    return { plan: null, error: "Không đọc/lưu được lịch trên thiết bị này. Hãy kiểm tra bộ nhớ trình duyệt.", readOnly: true };
  }
}

export async function saveStudyPlan(plan: StudyPlan): Promise<void> {
  const previous = await db.get<unknown>(STUDY_PLAN_KEY);
  if (previous !== undefined) await db.set(`${STUDY_PLAN_KEY}.backup`, previous);
  await db.set(STUDY_PLAN_KEY, plan);
}
