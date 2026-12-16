import { useEffect, useMemo, useState } from "preact/hooks";
import { Button, Card, cls, go } from "../ui";
import {
  STUDY_DAYS, STUDY_SKILL_NAMES, STUDY_STAGES, STUDY_STATUS_NAMES,
  addStudyDays, backupDatesForStudyWeek, createStudyMakeup, currentStudyStageMonth,
  ensureStudyWeek, loadStudyPlan, localDateString, moveStudyMakeup, recordStudySession,
  replaceStudySchedule, saveStudyPlan, sessionsInStudyWeek, studyActualMinutes,
  studyMondayOf, studyPlannedMinutes, studySessionById, studyWeekStart, studyWeekday,
  skipStudySession, markStudyMissed,
  type StudyEnergy, type StudyPlan, type StudySession, type StudySkill, type StudyStatus, type StudyTemplate,
} from "../studyPlan";

const MINUTE_CHOICES = [10, 15, 20, 30, 45, 60, 120];
const START_LEVELS = [
  ["beginner", "Mới bắt đầu"], ["level-1", "HSK 3.0 cấp 1"], ["level-2", "HSK 3.0 cấp 2"],
  ["level-3", "HSK 3.0 cấp 3"], ["level-4", "HSK 3.0 cấp 4"],
] as const;

function copyPlan(plan: StudyPlan): StudyPlan {
  return JSON.parse(JSON.stringify(plan)) as StudyPlan;
}

function dateLabel(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString("vi-VN", { day: "numeric", month: "short" });
}

function weekRangeLabel(start: string): string {
  return `${dateLabel(start)} – ${dateLabel(addStudyDays(start, 6))}`;
}

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  if (hours && rest) return `${hours} giờ ${rest} phút`;
  if (hours) return `${hours} giờ`;
  return `${rest} phút`;
}

function weekDayLabel(date: string): string {
  return STUDY_DAYS.find((day) => day.id === studyWeekday(date))?.name || "Ngày khác";
}

function skillText(skills: StudySkill[]): string {
  return skills.map((skill) => STUDY_SKILL_NAMES[skill]).join(" · ") || "Chưa gắn kỹ năng";
}

function newTemplate(): StudyTemplate {
  return {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, day: 2, minutes: 30, time: "",
    title: "Buổi học cá nhân", objective: "Ôn phần trọng tâm theo mục tiêu của bạn.",
    useCase: "Tình huống do người học chọn.", skills: ["listen", "speak", "read", "write"],
  };
}

export function StudyPlanHome() {
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [readOnly, setReadOnly] = useState(false);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  const [editingSchedule, setEditingSchedule] = useState(false);
  const [draftTemplates, setDraftTemplates] = useState<StudyTemplate[]>([]);
  const [draftBackupDays, setDraftBackupDays] = useState<number[]>([]);
  const [draftMakeupEnabled, setDraftMakeupEnabled] = useState(true);
  const [message, setMessage] = useState("");
  const [loggingId, setLoggingId] = useState<string | null>(null);
  const today = localDateString();
  const weekStart = studyWeekStart(today, weekOffset);
  const weekSessions = useMemo(() => plan ? sessionsInStudyWeek(plan, weekStart) : [], [plan, weekStart]);

  useEffect(() => {
    let alive = true;
    loadStudyPlan().then((result) => {
      if (!alive) return;
      setPlan(result.plan);
      setLoadError(result.error || "");
      setReadOnly(result.readOnly);
      setLoaded(true);
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!plan || readOnly || weekStart < studyMondayOf(today)) return;
    const next = copyPlan(plan);
    if (ensureStudyWeek(next, weekStart, today)) {
      setPlan(next);
      void saveStudyPlan(next).catch(() => setMessage("Không lưu được lịch mới. Hãy xuất JSON trong Cài đặt trước khi tải lại."));
    }
  }, [weekStart, loaded]);

  const commit = (next: StudyPlan, note?: string) => {
    setPlan(next);
    if (note) setMessage(note);
    void saveStudyPlan(next).then(() => {
      if (!note) setMessage("Đã lưu trên thiết bị này.");
    }).catch(() => {
      setReadOnly(true);
      setMessage("Không lưu được vào IndexedDB. Lịch đang ở chế độ chỉ đọc; hãy xuất JSON trong Cài đặt trước khi tải lại.");
    });
  };

  const updatePlan = (fn: (draft: StudyPlan) => boolean | void, note?: string) => {
    if (!plan || readOnly) return;
    const next = copyPlan(plan);
    if (fn(next) === false) {
      setMessage("Không thể cập nhật: cậu có thể đã đủ hai phiên bù trong tuần hoặc chọn ngày không bật làm ngày bù.");
      return;
    }
    commit(next, note);
  };

  if (!loaded) return <div class="card" data-testid="study-plan-loading"><p class="muted">Đang mở lịch học…</p></div>;
  if (!plan) return (
    <div class="stack" data-testid="study-plan-error">
      <Card><h2 class="h2">Không mở được lịch học</h2><p class="muted">{loadError || "Dữ liệu lịch chưa sẵn sàng."}</p><p class="muted small">Lịch cũ không bị ghi đè. Cậu có thể xuất dữ liệu tổng thể trong Cài đặt để lưu lại.</p><Button kind="ghost" onClick={() => go("/settings")}>Mở Cài đặt</Button></Card>
    </div>
  );

  const todaySessions = weekSessions.filter((session) => session.date === today);
  const currentSession = todaySessions.find((session) => session.status === "scheduled");
  const completedToday = todaySessions.find((session) => session.status === "completed" || session.status === "partial");
  const missedSessions = weekSessions.filter((session) => session.status === "missed");
  const actualToday = studyActualMinutes(todaySessions);
  const plannedMinutes = studyPlannedMinutes(weekSessions);
  const actualWeek = studyActualMinutes(weekSessions);
  const stageMonth = currentStudyStageMonth(plan, today);
  const stage = STUDY_STAGES.find((item) => stageMonth >= item.start && stageMonth <= item.end) || STUDY_STAGES[0];
  const skillCounts = Object.fromEntries(Object.keys(STUDY_SKILL_NAMES).map((skill) => [
    skill, plan.sessions.filter((session) => session.practicedSkills.includes(skill as StudySkill)).length,
  ])) as Record<StudySkill, number>;

  const beginScheduleEdit = () => {
    setDraftTemplates(plan.templates.map((item) => ({ ...item, skills: [...item.skills] })));
    setDraftBackupDays([...plan.preferences.backupDays]);
    setDraftMakeupEnabled(plan.preferences.makeupEnabled);
    setEditingSchedule(true);
  };

  const saveSchedule = () => {
    if (!draftTemplates.length) { setMessage("Lịch cần có ít nhất một buổi."); return; }
    if (draftTemplates.some((template) => template.skills.length === 0)) { setMessage("Mỗi buổi cần giữ ít nhất một kỹ năng để theo dõi riêng."); return; }
    const next = copyPlan(plan);
    replaceStudySchedule(next, draftTemplates, draftBackupDays, draftMakeupEnabled, today);
    ensureStudyWeek(next, weekStart, today);
    commit(next, "Lịch tuần mới áp dụng từ thứ Hai tới; các phiên đã ghi nhận được giữ nguyên.");
    setEditingSchedule(false);
  };

  const updateTemplate = (index: number, patch: Partial<StudyTemplate>) => {
    setDraftTemplates((items) => items.map((item, i) => i === index ? { ...item, ...patch } : item));
  };

  const handleMakeup = (originId: string, date: string, mode: "backup" | "carryover") => {
    updatePlan((next) => !!createStudyMakeup(next, originId, date, mode, today), "Đã nối phiên bù với mục tiêu buổi gốc.");
  };

  const updateMakeup = (id: string, date: string, minutes: number, time: string) => {
    updatePlan((next) => moveStudyMakeup(next, id, date, minutes, time, today), "Đã cập nhật phiên bù.");
  };

  const markMissed = (id: string) => updatePlan((next) => markStudyMissed(next, id, today), "Đã ghi nhận buổi lỡ. Cậu có thể chọn học bù hoặc bỏ qua.");
  const skip = (id: string) => updatePlan((next) => skipStudySession(next, id), "Đã bỏ qua có chủ đích; lịch không tạo bài nợ.");

  const saveSessionLog = (id: string, minutes: number, skills: StudySkill[]) => {
    if (!plan || readOnly) return;
    const next = copyPlan(plan);
    if (!recordStudySession(next, id, minutes, skills)) {
      setMessage("Số phút chưa hợp lệ. Phiên bù tối đa 30 phút; phần ít hơn mục tiêu được lưu là một phần.");
      return;
    }
    commit(next, "Đã lưu thời gian học chủ động và kỹ năng cậu tự chọn.");
    setLoggingId(null);
  };

  const suggested = currentSession
    ? Math.min(currentSession.targetMinutes, plan.preferences.availableMinutes, plan.preferences.energy === "low" ? 15 : 300)
    : 0;

  return (
    <div class="stack study-plan-page" data-testid="study-plan">
      <header class="study-heading">
        <div><p class="muted study-eyebrow">GIA SƯ HƯỚNG DẪN</p><h1 class="study-title">Cùng chọn nhịp học phù hợp.</h1><p class="muted">Lịch có thể co giãn theo công việc và sức của cậu. Ngày nghỉ không bị xem là tụt tiến độ.</p></div>
        <span class="chip blue">Mục tiêu HSK 3.0</span>
      </header>

      {(loadError || message) && <p class={cls("study-message", loadError && "study-warning")} role="status">{loadError || message}</p>}

      <div class="grid cols-2 study-top-grid">
        <Card class="study-goal-card" data-testid="study-goal">
          <div class="row spread"><h2 class="h2">Mục tiêu 3 năm</h2><span class="chip pink">HSK 3.0</span></div>
          <p class="study-goal-line">Cố gắng hướng tới <strong>cấp {plan.goal.targetLevel}</strong> trong <strong>{plan.goal.durationMonths} tháng</strong>.</p>
          <p class="muted small">Mục tiêu theo dõi, không phải cam kết chắc chắn sẽ đỗ. Kế hoạch mặc định khoảng 4 giờ học chủ động mỗi tuần.</p>
          <label class="field"><span>Trình độ hiện tại</span><select value={plan.goal.startingLevel} disabled={readOnly} onChange={(e) => updatePlan((next) => {
            next.goal.startingLevel = (e.target as HTMLSelectElement).value;
          }, "Đã cập nhật mức khởi điểm tự khai.")}>
            {START_LEVELS.map(([value, label]) => <option value={value}>{label}</option>)}
          </select></label>
          <label class="study-check"><input type="checkbox" checked={plan.goal.baselineStatus === "self-adjusted-after-assessment"} disabled={readOnly} onChange={(e) => updatePlan((next) => { next.goal.baselineStatus = (e.target as HTMLInputElement).checked ? "self-adjusted-after-assessment" : "awaiting-assessment"; })} />Tôi đã làm đánh giá và tự cập nhật mức gần nhất</label>
          <p class="muted small">Bài đánh giá đầu vào chưa được tích hợp; chọn mức gần nhất sau khi tự đánh giá. Mốc số từ chưa được thêm vì chưa xác minh nguồn.</p>
        </Card>

        <Card class="study-checkin-card" data-testid="study-checkin">
          <span class="chip yellow">ĐIỀU CHỈNH HÔM NAY</span>
          <h2 class="h2">Hôm nay cậu còn thời gian và năng lượng thế nào?</h2>
          <div class="grid cols-2">
            <label class="field"><span>Thời gian có thể học</span><select value={plan.preferences.availableMinutes} disabled={readOnly} onChange={(e) => updatePlan((next) => { next.preferences.availableMinutes = Number((e.target as HTMLSelectElement).value) as 15 | 30 | 45; })}>
              <option value="15">10–20 phút</option><option value="30">30 phút</option><option value="45">45 phút</option>
            </select></label>
            <label class="field"><span>Năng lượng</span><select value={plan.preferences.energy} disabled={readOnly} onChange={(e) => updatePlan((next) => { next.preferences.energy = (e.target as HTMLSelectElement).value as StudyEnergy; })}>
              <option value="low">Thấp · học nhẹ</option><option value="medium">Vừa</option><option value="high">Cao · học sâu</option>
            </select></label>
          </div>
          {currentSession ? (
            <div class="study-recommendation">
              <div class="study-recommendation-title">{currentSession.title}</div>
              <p class="muted">Gợi ý {suggested} phút trong mục tiêu {currentSession.targetMinutes} phút. {plan.preferences.energy === "low" ? "Chỉ làm phần cốt lõi, không thêm bài mới." : "Dừng hoặc ghi một phần nếu hôm nay cần nghỉ sớm."}</p>
              <p class="muted small"><strong>Sau buổi này:</strong> {currentSession.objective} <strong>Dùng trong:</strong> {currentSession.useCase}</p>
              <div class="study-skill-list">{currentSession.skills.map((skill) => <span class="chip blue">{STUDY_SKILL_NAMES[skill]}</span>)}</div>
              <div class="tools"><Button kind="primary" small onClick={() => go("/lessons")}>Mở bài học</Button>{!readOnly && <Button kind="ghost" small onClick={() => setLoggingId(currentSession.id)}>Ghi nhận sau khi học</Button>}</div>
            </div>
          ) : (
            <div class="study-rest-note">
              <strong>{completedToday ? `Đã ghi nhận ${formatMinutes(actualToday)} học chủ động hôm nay.` : missedSessions.length ? "Hôm nay không có buổi bắt buộc." : "Hôm nay không có buổi học bắt buộc."}</strong>
              <p class="muted">{completedToday
                ? completedToday.status === "partial" ? "Phiên được lưu là một phần. Không cần học bù trừ khi cậu muốn chuyển phần trọng tâm." : "Gia sư không tự giao thêm bài. Cậu có thể nghỉ hoặc xem lại điều đã học."
                : plan.preferences.backupDays.includes(studyWeekday(today)) && missedSessions.length
                ? "Đây là ngày dự phòng. Cậu có thể chọn một phiên bù trong lịch tuần, hoặc nghỉ nếu không muốn học bù."
                : "Gia sư không tự giao thêm bài. Cậu có thể nghỉ hoặc mở bài học khi thấy phù hợp."}</p>
              {missedSessions.length > 0 && <p class="muted">Có {missedSessions.length} buổi lỡ đang chờ lựa chọn trong lịch tuần.</p>}
              <Button kind="ghost" small onClick={() => go("/lessons")}>Mở bài học</Button>
            </div>
          )}
          <p class="muted small study-limitation">Gợi ý hiện dựa trên lịch và lựa chọn hôm nay; dữ liệu lỗi/ôn đến hạn chưa được nối. Lịch này chưa gắn bài HSK hay audio đã xác minh.</p>
        </Card>
      </div>

      <Card class="study-roadmap" data-testid="study-roadmap">
        <div class="row spread"><div><h2 class="h2">Lộ trình tham khảo · tháng {stageMonth}/36</h2><p class="muted">{stage.title} · {stage.detail}</p></div><span class="chip green">{plan.goal.baselineStatus === "awaiting-assessment" ? "Chờ đánh giá đầu vào" : "Đã tự cập nhật sau đánh giá"}</span></div>
        <div class="study-stage-strip">{STUDY_STAGES.map((item) => <div class={cls("study-stage", stageMonth >= item.start && stageMonth <= item.end && "active")}><strong>Tháng {item.start}–{item.end}</strong><span>{item.title}</span></div>)}</div>
        <p class="muted small">Mỗi tháng đề xuất kiểm tra ngắn nghe, nói, đọc, viết; mỗi 3–4 tháng xem lại giai đoạn theo kết quả thật. Mốc số từ, nội dung thi và audio chuẩn sẽ chỉ được thêm sau khi xác minh syllabus HSK 3.0, nguồn, giấy phép và phiên bản.</p>
      </Card>

      <section class="study-week-section" data-testid="study-week">
        <div class="row spread study-week-heading"><div><h2 class="h2">Lịch tuần</h2><p class="muted">{weekRangeLabel(weekStart)} · {formatMinutes(plannedMinutes)} đã lên lịch · {formatMinutes(actualWeek)} học chủ động thực tế</p></div><div class="tools"><Button kind="ghost" small onClick={() => setWeekOffset((offset) => offset - 1)}>← Tuần trước</Button><Button kind="ghost" small onClick={() => setWeekOffset((offset) => offset + 1)}>Tuần sau →</Button></div></div>
        <div class="study-week-counts">{(Object.keys(STUDY_STATUS_NAMES) as StudyStatus[]).map((status) => <span class="chip">{weekSessions.filter((session) => session.status === status).length} {STUDY_STATUS_NAMES[status]}</span>)}</div>
        {!readOnly && <div class="study-edit-row"><Button kind="blue" small onClick={() => editingSchedule ? setEditingSchedule(false) : beginScheduleEdit()}>{editingSchedule ? "Đóng chỉnh lịch" : "Chỉnh lịch tuần"}</Button></div>}
        {!readOnly && loggingId && studySessionById(plan, loggingId) && <StudySessionLogForm
          session={studySessionById(plan, loggingId)!}
          onCancel={() => setLoggingId(null)}
          onSave={(minutes, skills) => saveSessionLog(loggingId, minutes, skills)}
        />}
        {editingSchedule && !readOnly && (
          <Card class="study-schedule-editor" data-testid="study-schedule-editor">
            <div class="row spread"><h3 class="h3">Chỉnh lịch tuần</h3><span class="chip">Buổi mới từ thứ Hai tới</span></div>
            <p class="muted small">Để trống giờ nếu chưa muốn cố định. Lịch hiện tại và các phiên đã ghi nhận được giữ nguyên. Thứ Bảy dài gồm hai phần 60 phút, nghỉ 15 phút giữa buổi.</p>
            <div class="study-template-list">{draftTemplates.map((template, index) => (
              <div class="study-template-row" key={template.id}>
                <strong>{template.title}</strong>
                <label class="field"><span>Ngày</span><select value={template.day} onChange={(e) => updateTemplate(index, { day: Number((e.target as HTMLSelectElement).value) })}>{STUDY_DAYS.map((day) => <option value={day.id}>{day.name}</option>)}</select></label>
                <label class="field"><span>Thời lượng</span><select value={template.minutes} onChange={(e) => updateTemplate(index, { minutes: Number((e.target as HTMLSelectElement).value) })}>{MINUTE_CHOICES.map((minutes) => <option value={minutes}>{minutes} phút</option>)}</select></label>
                <label class="field"><span>Giờ · tùy chọn</span><input type="time" value={template.time} onInput={(e) => updateTemplate(index, { time: (e.target as HTMLInputElement).value })} /></label>
                <Button kind="ghost" small onClick={() => setDraftTemplates((items) => items.filter((_, i) => i !== index))} disabled={draftTemplates.length <= 1}>Xóa</Button>
                <fieldset class="study-template-skill-picker"><legend>Kỹ năng</legend>{(Object.keys(STUDY_SKILL_NAMES) as StudySkill[]).map((skill) => <label class="study-check"><input type="checkbox" checked={template.skills.includes(skill)} onChange={(e) => updateTemplate(index, { skills: (e.target as HTMLInputElement).checked ? [...new Set([...template.skills, skill])] : template.skills.filter((item) => item !== skill) })} />{STUDY_SKILL_NAMES[skill]}</label>)}</fieldset>
              </div>
            ))}</div>
            <Button kind="ghost" small onClick={() => setDraftTemplates((items) => [...items, newTemplate()])}>+ Thêm buổi</Button>
            <div class="study-backup-settings"><strong>Ngày dự phòng cho học bù</strong><div class="tools">{STUDY_DAYS.map((day) => <label class="study-check"><input type="checkbox" checked={draftBackupDays.includes(day.id)} onChange={(e) => setDraftBackupDays((days) => (e.target as HTMLInputElement).checked ? [...new Set([...days, day.id])] : days.filter((item) => item !== day.id))} />{day.name}</label>)}</div><label class="study-check"><input type="checkbox" checked={draftMakeupEnabled} onChange={(e) => setDraftMakeupEnabled((e.target as HTMLInputElement).checked)} />Cho phép đề xuất học bù (tối đa 2 phiên/tuần)</label></div>
            <div class="tools"><Button kind="ghost" onClick={() => setEditingSchedule(false)}>Hủy</Button><Button kind="primary" onClick={saveSchedule}>Lưu lịch tuần</Button></div>
          </Card>
        )}
        <div class="study-week-days">{STUDY_DAYS.map((day) => {
          const date = addStudyDays(weekStart, (day.id + 6) % 7);
          const daySessions = weekSessions.filter((session) => session.date === date);
          const isBackup = plan.preferences.backupDays.includes(day.id);
          return <article class={cls("study-day", date === today && "is-today")} key={date}>
            <div class="study-day-header"><div><strong>{day.name}</strong><small>{dateLabel(date)}{date === today ? " · Hôm nay" : ""}</small></div>{!daySessions.length && <span class="muted small">{isBackup ? "Ngày bù · có thể nghỉ" : "Ngày nghỉ"}</span>}</div>
            {daySessions.map((session) => <StudySessionCard
              key={session.id} plan={plan} session={session} today={today} readOnly={readOnly}
              onLog={() => setLoggingId(session.id)} onMissed={() => markMissed(session.id)} onSkip={() => skip(session.id)}
              onMakeup={handleMakeup} onUpdateMakeup={updateMakeup}
            />)}
          </article>;
        })}</div>
        <p class="muted small">Thứ Tư và Chủ Nhật là ngày dự phòng, không phải ngày bắt buộc. Phiên bù nối mục tiêu buổi gốc, tối đa 30 phút; phiên bù thay thế buổi gốc và chỉ tính tiến độ một lần.</p>
      </section>

      <Card class="study-progress" data-testid="study-progress">
        <h2 class="h2">Tiến độ học chủ động</h2>
        <p class="muted">{plan.sessions.filter((session) => session.status === "completed").length} phiên hoàn thành · {plan.sessions.filter((session) => session.status === "partial").length} phiên một phần · {formatMinutes(plan.sessions.reduce((sum, session) => sum + Number(session.actualMinutes || 0), 0))} đã ghi nhận.</p>
        <div class="study-skill-list">{(Object.keys(STUDY_SKILL_NAMES) as StudySkill[]).map((skill) => <span class="chip blue">{STUDY_SKILL_NAMES[skill]} · {skillCounts[skill]} phiên</span>)}</div>
        <p class="muted small">Thời gian chỉ được tính khi cậu tự ghi số phút tập trung và chọn kỹ năng đã luyện. Không tính thời gian app chạy nền, nghe tranh thủ hoặc giờ nghỉ. Lịch không dùng streak hay điểm phạt.</p>
      </Card>
    </div>
  );
}

function StudySessionCard(props: {
  plan: StudyPlan; session: StudySession; today: string; readOnly: boolean;
  onLog: () => void; onMissed: () => void; onSkip: () => void;
  onMakeup: (originId: string, date: string, mode: "backup" | "carryover") => void;
  onUpdateMakeup: (id: string, date: string, minutes: number, time: string) => void;
}) {
  const { plan, session, today } = props;
  const isMakeup = session.kind === "makeup";
  const backupWeek = studyMondayOf(session.date) < studyMondayOf(today) ? studyMondayOf(today) : studyMondayOf(session.date);
  let actions = null;
  if (props.readOnly) actions = <p class="muted small">Lịch đang ở chế độ chỉ đọc do chưa lưu được thay đổi.</p>;
  else if (session.status === "scheduled") actions = (
    <div class="tools study-session-actions">
      {(session.status === "scheduled" && session.actualMinutes === null) && <Button kind="ghost" small onClick={props.onLog}>Ghi nhận sau buổi</Button>}
      {session.date <= today && !isMakeup && <Button kind="ghost" small onClick={props.onMissed}>Lỡ buổi</Button>}
      {session.date <= today && isMakeup && <Button kind="ghost" small onClick={props.onMissed}>Lỡ phiên bù</Button>}
    </div>
  );
  if (session.status === "missed") actions = isMakeup
    ? <div class="study-makeup-note"><p class="muted small">Phiên bù đã lỡ sẽ không tự tạo thêm phiên bù khác.</p><Button kind="ghost" small onClick={props.onSkip}>Bỏ qua có chủ đích</Button></div>
    : <StudyMakeupChoices plan={plan} session={session} today={today} weekStart={backupWeek} onMakeup={props.onMakeup} onSkip={props.onSkip} />;
  if (session.status === "rescheduled") actions = <p class="muted small">Buổi gốc được thay bằng phiên bù{session.rescheduledTo ? ` ngày ${dateLabel(session.rescheduledTo)}` : ""}; không cộng tiến độ lần hai.</p>;
  if (session.status === "completed" || session.status === "partial") actions = (
    <div class="study-session-result"><span class={cls("chip", session.status === "completed" ? "green" : "yellow")}>{formatMinutes(Number(session.actualMinutes || 0))} học chủ động · {STUDY_STATUS_NAMES[session.status]}</span><span class="muted small">{session.practicedSkills.length ? `Đã luyện: ${skillText(session.practicedSkills)}` : "Chưa chọn kỹ năng"}</span><Button kind="ghost" small onClick={props.onLog}>Chỉnh ghi nhận</Button></div>
  );
  if (session.status === "skipped") actions = <p class="muted small">Đã bỏ qua có chủ đích. Không tạo bài nợ.</p>;

  return <div class={cls("study-session", isMakeup && "is-makeup", `status-${session.status}`)} data-testid="study-session">
    <div class="row spread"><strong>{session.title}</strong><span class={cls("chip", session.status === "completed" ? "green" : session.status === "partial" ? "yellow" : isMakeup ? "blue" : "pink")}>{STUDY_STATUS_NAMES[session.status]}</span></div>
    <p class="muted small">{session.targetMinutes} phút{session.plannedStartTime ? ` · ${session.plannedStartTime}` : " · giờ tùy chọn"}{session.breakMinutes ? ` · 2 phần, nghỉ ${session.breakMinutes} phút` : ""}</p>
    <p class="muted small">{isMakeup ? "Ôn đúng mục tiêu của buổi gốc; không thêm bài mới." : "Mục tiêu thời gian · chưa gắn bài HSK/audio đã xác minh."}</p>
    <p class="muted small"><strong>Làm được:</strong> {session.objective} <strong>Dùng trong:</strong> {session.useCase}</p>
    <div class="study-skill-list">{session.skills.map((skill) => <span class="chip blue">{STUDY_SKILL_NAMES[skill]}</span>)}</div>
    {session.originSessionId && <small class="study-origin">Nối với buổi gốc · {session.originSessionId.split(":")[0]}</small>}
    {actions}
    {!props.readOnly && session.status === "scheduled" && isMakeup && <StudyMakeupEditor plan={plan} session={session} today={today} onUpdate={props.onUpdateMakeup} />}
  </div>;
}

function StudyMakeupChoices(props: {
  plan: StudyPlan; session: StudySession; today: string; weekStart: string;
  onMakeup: (originId: string, date: string, mode: "backup" | "carryover") => void; onSkip: () => void;
}) {
  const currentDates = backupDatesForStudyWeek(props.plan, props.weekStart, props.today);
  const nextWeek = addStudyDays(props.weekStart, 7);
  const nextDates = backupDatesForStudyWeek(props.plan, nextWeek, nextWeek);
  const [carryDate, setCarryDate] = useState(nextDates[0] || "");
  const selectedCarryDate = nextDates.includes(carryDate) ? carryDate : nextDates[0] || "";
  return <div class="study-makeup-choices">
    <p class="muted small">Chọn một ngày nếu cậu muốn dời buổi này. Phiên bù giữ mục tiêu buổi gốc và tối đa 30 phút.</p>
    {currentDates.length ? <div class="tools">{currentDates.map((date) => <Button kind="blue" small onClick={() => props.onMakeup(props.session.id, date, "backup")}>{weekDayLabel(date)} · {dateLabel(date)}</Button>)}</div>
        : nextDates.length ? <div class="study-carryover"><label class="field"><span>Tuần này đã đủ lượt; chọn ngày tuần sau</span><select value={selectedCarryDate} onChange={(e) => setCarryDate((e.target as HTMLSelectElement).value)}>{nextDates.map((date) => <option value={date}>{weekDayLabel(date)} · {dateLabel(date)}</option>)}</select></label><Button kind="blue" small disabled={!selectedCarryDate} onClick={() => props.onMakeup(props.session.id, selectedCarryDate, "carryover")}>Dời phần trọng tâm</Button></div>
        : <p class="muted small">Không còn ngày/lượt bù phù hợp. Có thể đổi lịch hoặc bỏ qua có chủ đích.</p>}
    <Button kind="ghost" small onClick={props.onSkip}>Bỏ qua có chủ đích</Button>
  </div>;
}

function StudyMakeupEditor(props: { plan: StudyPlan; session: StudySession; today: string; onUpdate: (id: string, date: string, minutes: number, time: string) => void }) {
  const { session, plan, today } = props;
  const initialWeek = studyMondayOf(session.date);
  const dates = backupDatesForStudyWeek(plan, initialWeek, today, session.id);
  if (!dates.includes(session.date)) dates.unshift(session.date);
  const [date, setDate] = useState(session.date);
  const [minutes, setMinutes] = useState(session.targetMinutes);
  const [time, setTime] = useState(session.plannedStartTime || "");
  return <div class="study-makeup-editor">
    <label class="field"><span>Ngày bù</span><select value={date} onChange={(e) => setDate((e.target as HTMLSelectElement).value)}>{dates.map((option) => <option value={option}>{weekDayLabel(option)} · {dateLabel(option)}</option>)}</select></label>
    <label class="field"><span>Thời lượng</span><select value={minutes} onChange={(e) => setMinutes(Number((e.target as HTMLSelectElement).value))}>{[10, 15, 20, 30].map((value) => <option value={value}>{value} phút</option>)}</select></label>
    <label class="field"><span>Giờ · tùy chọn</span><input type="time" value={time} onInput={(e) => setTime((e.target as HTMLInputElement).value)} /></label>
    <Button kind="ghost" small onClick={() => props.onUpdate(session.id, date, minutes, time)}>Cập nhật phiên bù</Button>
  </div>;
}

function StudySessionLogForm(props: { session: StudySession; onCancel: () => void; onSave: (minutes: number, skills: StudySkill[]) => void }) {
  const { session } = props;
  const [minutes, setMinutes] = useState(session.actualMinutes ?? 0);
  const [skills, setSkills] = useState<StudySkill[]>([...session.practicedSkills]);
  const max = session.kind === "makeup" ? 30 : 300;
  return <form class="study-log-form" data-testid="study-session-log" onSubmit={(event) => { event.preventDefault(); props.onSave(Number(minutes), skills); }}>
    <div class="row spread"><div><h3 class="h3">Ghi nhận phiên học</h3><p class="muted small">{session.title} · chỉ nhập thời gian tập trung thực tế.</p></div><button type="button" class="study-close" aria-label="Đóng" onClick={props.onCancel}>×</button></div>
    <label class="field"><span>Phút học chủ động</span><input type="number" min="1" max={max} step="1" value={minutes || ""} onInput={(event) => setMinutes(Number((event.target as HTMLInputElement).value))} placeholder={`1–${max}`} required /></label>
    <fieldset class="study-skill-checks"><legend>Kỹ năng thực sự đã luyện</legend>{session.skills.map((skill) => <label class="study-check"><input type="checkbox" checked={skills.includes(skill)} onChange={(event) => setSkills((old) => (event.target as HTMLInputElement).checked ? [...new Set([...old, skill])] : old.filter((item) => item !== skill))} />{STUDY_SKILL_NAMES[skill]}</label>)}</fieldset>
    <p class="muted small">Dưới {session.targetMinutes} phút sẽ lưu là “Một phần”. Không tự tính các kỹ năng cậu chưa chọn.</p>
    <div class="tools"><Button type="submit" kind="primary">Lưu ghi nhận</Button><Button type="button" kind="ghost" onClick={props.onCancel}>Hủy</Button></div>
  </form>;
}
