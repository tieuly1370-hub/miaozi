import {
  backupDatesForStudyWeek, createStudyMakeup, defaultStudyPlan, ensureStudyWeek,
  markStudyMissed, recordStudySession, sessionsInStudyWeek, skipStudySession,
  studyActualMinutes, studyPlannedMinutes, studyWeekday, replaceStudySchedule, moveStudyMakeup,
} from "../src/studyPlan.ts";

let failures = 0;
function check(name: string, condition: boolean) {
  console.log(`${condition ? "PASS" : "FAIL"} ${name}`);
  if (!condition) failures++;
}

const plan = defaultStudyPlan("2026-12-14");
const weeklyMinutes = plan.templates.reduce((sum, item) => sum + item.minutes, 0);
check("default plan targets HSK 3.0 level 4 in 36 months", plan.goal.syllabus_version === "HSK_3.0" && plan.goal.targetLevel === 4 && plan.goal.durationMonths === 36);
check("default week is four active hours", weeklyMinutes === 240);
check("backup days are Wednesday and Sunday", JSON.stringify(plan.preferences.backupDays) === JSON.stringify([3, 0]));
check("Saturday is two 60-minute parts with a 15-minute break", plan.templates.some((item) => item.day === 6 && item.minutes === 120 && item.breakMinutes === 15));

ensureStudyWeek(plan, "2026-12-14", "2026-12-14");
const sourceMonday = plan.sessions.find((session) => session.templateId === "mon-tones")!;
const sourceTuesday = plan.sessions.find((session) => session.templateId === "tue-listen-speak")!;
const sourceThursday = plan.sessions.find((session) => session.templateId === "thu-read")!;
const sourceSaturday = plan.sessions.find((session) => session.templateId === "sat-focused")!;
for (const source of [sourceMonday, sourceTuesday, sourceThursday, sourceSaturday]) source.status = "missed";
const destinationWeek = "2026-12-21";
const destinationDates = backupDatesForStudyWeek(plan, destinationWeek, "2026-12-22");
check("makeup choices are only future Wednesday/Sunday slots", destinationDates.length === 2 && destinationDates.every((date) => [3, 0].includes(studyWeekday(date))));
const first = createStudyMakeup(plan, sourceMonday.id, destinationDates[0], "carryover", "2026-12-22");
const second = createStudyMakeup(plan, sourceTuesday.id, destinationDates[1], "carryover", "2026-12-22");
check("makeups are linked, replace the source, and keep its objective", !!first && !!second && first.originSessionId === sourceMonday.id && sourceMonday.status === "rescheduled" && first.objective === sourceMonday.objective);
check("makeup sessions preserve HSK syllabus version and unverified content status", first?.syllabus_version === "HSK_3.0" && first.source_id === null && first.verification_status === "not-loaded");
check("no more than two makeups can be created in a week", createStudyMakeup(plan, sourceThursday.id, destinationDates[0], "carryover", "2026-12-22") === null);
check("the source week excludes a rescheduled session from planned minutes", !sessionsInStudyWeek(plan, "2026-12-14").some((session) => session.id === sourceMonday.id && studyPlannedMinutes([session]) > 0));
check("a learner can change makeup date, duration and optional time", !!first && moveStudyMakeup(plan, first.id, "2027-01-03", 20, "08:30", "2026-12-22") && first.date === "2027-01-03" && first.targetMinutes === 20 && first.plannedStartTime === "08:30");

const longMakeupDate = "2026-12-30";
const longMakeup = createStudyMakeup(plan, sourceSaturday.id, longMakeupDate, "carryover", "2026-12-22");
check("a missed two-hour Saturday session becomes at most a 30-minute makeup", longMakeup?.targetMinutes === 30 && longMakeup.originSessionId === sourceSaturday.id);
check("15 focused minutes on a longer makeup are partial", !!longMakeup && recordStudySession(plan, longMakeup.id, 15, ["listen"]) && longMakeup.status === "partial");
check("progress counts actual makeup time once and never counts the replaced source", !!longMakeup && studyActualMinutes([sourceSaturday, longMakeup]) === 15 && sourceSaturday.actualMinutes === null);
const oneMoreMakeup = createStudyMakeup(plan, sourceThursday.id, "2027-01-06", "carryover", "2026-12-22");
check("a missed makeup cannot create another chained makeup", !!oneMoreMakeup && markStudyMissed(plan, oneMoreMakeup.id, "2027-01-07") && createStudyMakeup(plan, oneMoreMakeup.id, "2027-01-10", "carryover", "2027-01-07") === null);

const skipped = plan.sessions.find((session) => session.templateId === "fri-write")!;
skipped.status = "missed";
check("missed session can be skipped without generating backlog", skipStudySession(plan, skipped.id) && skipped.status === "skipped");
const empty = defaultStudyPlan("2026-12-16");
check("old weeks are not materialized into an infinite backlog", !ensureStudyWeek(empty, "2026-11-30", "2026-12-16") && empty.sessions.length === 0);

const editable = defaultStudyPlan("2026-12-14");
ensureStudyWeek(editable, "2026-12-14", "2026-12-14");
ensureStudyWeek(editable, "2026-12-21", "2026-12-14");
const kept = editable.sessions.find((session) => session.templateId === "mon-tones")!;
recordStudySession(editable, kept.id, 30, ["listen"]);
replaceStudySchedule(editable, [{
  id: "new-thursday", day: 4, minutes: 45, time: "", title: "Buổi mới",
  objective: "Mục tiêu", useCase: "Tình huống", skills: ["read"],
}], [4], false, "2026-12-14");
check("schedule edits preserve current-week records and replace untouched future sessions", kept.status === "completed" && !sessionsInStudyWeek(editable, "2026-12-21").length);
ensureStudyWeek(editable, "2026-12-21", "2026-12-14");
check("new schedule materializes from the next week", sessionsInStudyWeek(editable, "2026-12-21").length === 1 && sessionsInStudyWeek(editable, "2026-12-21")[0].targetMinutes === 45);
check("turning off makeups disables new makeup dates", backupDatesForStudyWeek(editable, "2026-12-28", "2026-12-22").length === 0);

console.log(failures ? `${failures} FAIL` : "ALL PASS");
process.exit(failures ? 1 : 0);
