import { useEffect, useState } from "preact/hooks";
import { getLesson } from "../data/lessonsRepo";
import { Card, Button, cls, go } from "../ui";
import { InkPad } from "./write";
import { readGuidedCourse, updateGuidedLesson, type GuidedLessonRecord, type GuidedStage, type LessonSkill } from "../guidedCourse";

const STAGES: { id: GuidedStage; label: string }[] = [
  { id: "teacher", label: "Gia sư" },
  { id: "audio", label: "Nghe" },
  { id: "read", label: "Đọc" },
  { id: "speak", label: "Nói" },
  { id: "write", label: "Viết" },
  { id: "finish", label: "Chốt buổi" },
];
const SKILL_LABEL: Record<LessonSkill, string> = { listen: "Nghe", read: "Đọc", speak: "Nói", write: "Viết" };

export function GuidedLessonPage(props: { n?: number }) {
  const requested = Math.floor(props.n || 1);
  const n = Math.max(1, Math.min(19, requested));
  const lesson = getLesson(n);
  const [record, setRecord] = useState<GuidedLessonRecord | null>(null);
  const [stage, setStage] = useState<GuidedStage>("teacher");
  const [pinyinOn, setPinyinOn] = useState(true);
  const [meaningOn, setMeaningOn] = useState(false);
  const [modelOn, setModelOn] = useState(true);
  const [didSpeak, setDidSpeak] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [loading, setLoading] = useState(true);

  const readProgress = () => {
    setLoading(true); setStorageError("");
    void readGuidedCourse().then((v) => {
      const saved = v.lessons[String(n)] || null;
      setRecord(saved);
      setStage(saved?.stage || "teacher");
      setLoading(false);
    }).catch((e: unknown) => { setStorageError(e instanceof Error ? e.message : "Không đọc được tiến độ bài học."); setLoading(false); });
  };
  useEffect(() => { readProgress(); }, [n]);

  if (requested < 1 || requested > 19 || !lesson) return <Card><h2 class="h2">Bài khóa HSK 1 hiện có từ bài 1 đến bài 19</h2><Button onClick={() => go("/lessons")}>Về danh sách bài</Button></Card>;
  const focus = lesson.words[0];
  const sentence = lesson.sentences.find((s) => s.hanzi.includes("你们好")) || lesson.sentences[0];
  const stageIndex = STAGES.findIndex((s) => s.id === stage);
  const save = async (patch: Parameters<typeof updateGuidedLesson>[1]) => {
    try {
      const next = await updateGuidedLesson(n, patch);
      setRecord(next); setStorageError("");
      return next;
    } catch (e) {
      setStorageError(e instanceof Error ? e.message : "Không lưu được tiến độ. Dữ liệu cũ vẫn được giữ nguyên.");
      return null;
    }
  };
  const goTo = async (nextStage: GuidedStage, skill?: LessonSkill) => {
    const practiced = new Set(record?.skillsPracticed || []);
    if (skill) practiced.add(skill);
    const skillsPracticed = [...practiced];
    const skillsPending = (Object.keys(SKILL_LABEL) as LessonSkill[]).filter((x) => !practiced.has(x));
    const next = await save({ status: "started", stage: nextStage, skillsPracticed, skillsPending });
    if (next) setStage(nextStage);
  };
  const finish = async () => {
    const practiced = record?.skillsPracticed || [];
    const skillsPending = (Object.keys(SKILL_LABEL) as LessonSkill[]).filter((x) => !practiced.includes(x));
    const next = await save({ status: "studied", stage: "finish", skillsPending, completedAt: Date.now() });
    if (next) setRecord(next);
  };
  const wordPinyin = focus?.pinyin || "";
  const sentencePinyin = sentence?.pinyin || wordPinyin;

  if (loading) return <div class="stack"><Card><p class="muted">Đang mở bài khóa…</p></Card></div>;
  if (storageError && !record) return (
    <div class="stack guided-page">
      <Card><h2 class="h2">Chưa mở được tiến độ học</h2><p class="bad-text">{storageError}</p><p class="muted">App chưa ghi gì đè lên dữ liệu hiện có.</p><Button onClick={readProgress}>Thử đọc lại</Button></Card>
    </div>
  );

  return (
    <div class="stack guided-page" data-testid="guided-lesson">
      <section class="guided-head">
        <div>
          <p class="study-eyebrow">BÀI KHÓA · HSK 1 · BÀI {n}</p>
          <h2 class="guided-title">{lesson.titleVi || lesson.titleZh}</h2>
          <p class="muted">Một buổi học có hướng dẫn. Có thể dừng và tiếp tục sau; không cần làm lại cả bài vì một lỗi.</p>
        </div>
        <div class="guided-head-actions">
          <button class={cls("chip", pinyinOn && "blue")} type="button" aria-pressed={pinyinOn} onClick={() => setPinyinOn((v) => !v)}>
            Pinyin {pinyinOn ? "đang bật" : "đang tắt"}
          </button>
          <span class={cls("chip", record?.status === "studied" ? "green" : "pink")}>
            {record?.status === "studied" ? "Đã học · xem phần cần ôn" : record ? "Đang học" : "Chưa bắt đầu"}
          </span>
        </div>
      </section>

      <div class="guided-provenance" role="note">
        Bản thử dùng dữ liệu HSK 1 đang có trong Miaozi. Nguồn phân phối và giấy phép chưa được xác minh trong mốc này; chưa gắn nhãn nội dung chính thức. Audio mẫu chuẩn chưa sẵn sàng.
        <details>
          <summary>Thông tin nguồn và phiên bản</summary>
          <p><b>syllabus_version:</b> HSK_3_0 (theo cấu hình hiện có của repo; đang chờ đối chiếu).</p>
          <p><b>content_version:</b> legacy-curriculum-2.13.0 · <b>license_status:</b> unknown · <b>verification_status:</b> pending · <b>verified_on:</b> chưa xác minh.</p>
          <a href={`https://nhaihsk.com/vocab/hsk1/lesson-${n}`} target="_blank" rel="noreferrer">Nguồn tham chiếu đang được rà soát ↗</a>
        </details>
      </div>

      <div class="guided-stepper" aria-label="Các bước trong buổi học">
        {STAGES.map((s, i) => <div key={s.id} class={cls("guided-step", i < stageIndex && "done", i === stageIndex && "current")}>
          <span class="guided-step-num">{i < stageIndex ? "✓" : i + 1}</span><span>{s.label}</span>
        </div>)}
      </div>

      {stage === "teacher" && <Card class="guided-teach" data-testid="guided-teacher">
        <div class="guided-kicker">MỤC TIÊU HÔM NAY</div>
        <h3 class="h3">Làm quen với {focus?.hanzi || "từ mới"} trong chủ đề “{lesson.titleVi || lesson.titleZh}”</h3>
        <p class="muted">Sau buổi này, cậu đã học một phần nhỏ của bài. Không cần thuộc hết danh sách từ mới mới được sang bài tiếp theo; phần cần củng cố sẽ được ôn riêng.</p>
        {focus && <div class="guided-model-row">
          <div><span class="guided-hanzi">{focus.hanzi}</span>{pinyinOn && <span class="pinyin">{focus.pinyin}</span>}</div>
          <div><span class="muted">Nghĩa trong dữ liệu bài</span><strong>{focus.vi}</strong></div>
        </div>}
        <div class="guided-teacher-note">
          <span class="guided-avatar">師</span>
          <p><b>Gia sư:</b> Mình học từng phần cho chắc. Trước tiên nhìn chữ và nghĩa, sau đó đọc câu, thử nói và dùng bút viết. Phần còn lại của bài sẽ được chia cho lượt sau.</p>
        </div>
        <div class="guided-word-preview">
          {(lesson.words || []).slice(0, 4).map((w) => <div class="guided-word-chip" key={w.id}>
            <strong>{w.hanzi}</strong>{pinyinOn && <span>{w.pinyin}</span>}<small>{w.vi}</small>
          </div>)}
        </div>
        <div class="guided-footer"><span class="muted">Buổi trọn vẹn dự kiến 45 phút · tiến độ lưu trên thiết bị.</span><Button kind="primary" onClick={() => goTo("audio")}>Bắt đầu buổi học</Button></div>
      </Card>}

      {stage === "audio" && <Card class="guided-audio" data-testid="guided-audio">
        <div class="guided-kicker">NGHE · THANH ĐIỆU</div>
        <h3 class="h3">Mẫu nghe chuẩn chưa được xác minh</h3>
        <p>App chưa phát audio tổng hợp làm mẫu phát âm. Bước nghe được ghi là <b>chưa luyện</b>; cậu vẫn có thể tiếp tục bài khóa.</p>
        <div class="guided-missing-audio"><span aria-hidden="true">♫</span><div><b>Audio đang chờ kiểm duyệt</b><small>Cần khớp transcript, nguồn, quyền sử dụng và kiểm tra phát âm trước khi mở.</small></div></div>
        <div class="guided-footer"><span class="muted">Bỏ qua bước này không làm bài bị khóa.</span><Button kind="blue" onClick={() => goTo("read")}>Tiếp tục, không tính Nghe</Button></div>
      </Card>}

      {stage === "read" && <Card class="guided-read" data-testid="guided-read">
        <div class="guided-kicker">ĐỌC · TỰ NHỚ NGHĨA</div>
        <h3 class="h3">Đọc câu trong bài</h3>
        <p class="muted">Đọc chữ Hán trước. Nếu cần gợi ý, bật Pinyin ở phía trên.</p>
        {sentence ? <div class="guided-sentence">
          <div class="guided-sentence-hanzi">{sentence.hanzi}</div>
          {pinyinOn && <div class="pinyin">{sentence.pinyin}</div>}
          <button type="button" class="link-btn" onClick={() => setMeaningOn((v) => !v)}>{meaningOn ? "Ẩn nghĩa" : "Hiện nghĩa"}</button>
          {meaningOn && <p class="guided-meaning">{sentence.vi}</p>}
        </div> : <p class="muted">Bài chưa có câu đọc được xác minh; cậu có thể tiếp tục sang bước khác.</p>}
        <div class="guided-footer"><span class="muted">Không có câu trắc nghiệm để chặn tiến độ.</span><Button kind="blue" onClick={() => goTo("speak", "read")}>Đã thử đọc · sang Nói</Button></div>
      </Card>}

      {stage === "speak" && <Card class="guided-speak" data-testid="guided-speak">
        <div class="guided-kicker">NÓI · TỰ LUYỆN</div>
        <h3 class="h3">Đọc câu thành tiếng một lần</h3>
        <p class="muted">Cậu có thể luyện miệng theo Pinyin. Vì mẫu audio chưa xác minh, app không chấm đúng sai thanh điệu và không thu hoặc tải giọng nói.</p>
        {sentence && <div class="guided-speech-prompt"><strong>{sentence.hanzi}</strong>{pinyinOn && <span>{sentence.pinyin}</span>}</div>}
        <div class="guided-footer"><span class="muted">Xác nhận chỉ ghi nhận cậu đã tự luyện, không phải đánh giá phát âm.</span>
          <Button kind="pink" onClick={() => { setDidSpeak(true); void goTo("write", "speak"); }}>{didSpeak ? "Đã ghi nhận luyện nói" : "Mình đã đọc thành tiếng"}</Button>
        </div>
        <button class="link-btn" type="button" onClick={() => goTo("write")}>Tiếp tục, chưa tính Nói</button>
      </Card>}

      {stage === "write" && focus && <Card class="guided-write" data-testid="guided-write">
        <div class="guided-kicker">VIẾT BẰNG BÚT CẢM ỨNG</div>
        <h3 class="h3">Nhìn mẫu một lần, rồi thử viết từ trí nhớ</h3>
        <div class="guided-write-model">
          {modelOn ? <><span class="guided-hanzi">{focus.hanzi}</span>{pinyinOn && <span class="pinyin">{wordPinyin}</span>}<small>{focus.vi}</small></>
            : <><span class="guided-hanzi guided-hidden-model">　</span><span class="pinyin">{pinyinOn ? wordPinyin : "Pinyin đang ẩn"}</span><small>{focus.vi}</small></>}
          <button type="button" class="link-btn" onClick={() => setModelOn((v) => !v)}>{modelOn ? "Ẩn chữ mẫu" : "Hiện chữ mẫu"}</button>
        </div>
        <div class="guided-write-phases">
          <span class={cls(record?.writePhase !== "recall" && "on")}>1 · Viết theo mẫu</span>
          <span class={cls(record?.writePhase === "recall" && "on")}>2 · Viết từ nhớ</span>
        </div>
        <p class="muted">Viết trực tiếp bằng bút trên ô giấy. Bản này lưu nét trên thiết bị để cậu xem lại; chưa chấm nét hoặc thứ tự nét.</p>
        <InkPad key={record?.writePhase || "copy"} initial={record?.writePhase === "recall" ? (record.recallStrokes || []) : (record?.copyStrokes || [])}
          grid height={300} onSave={(strokes) => {
            const patch = record?.writePhase === "recall" ? { recallStrokes: strokes } : { copyStrokes: strokes };
            void save(patch);
          }} />
        <div class="guided-footer">
          {record?.writePhase === "recall"
            ? <><span class="muted">Cậu tự đối chiếu với mẫu sau khi thử nhớ.</span><Button kind="green" onClick={() => goTo("finish", "write")}>Đã thử viết · chốt buổi</Button></>
            : <><span class="muted">Viết một lượt rồi chuyển sang nhớ lại.</span><Button kind="yellow" onClick={async () => {
              setModelOn(false);
              const next = await save({ writePhase: "recall", recallStrokes: [], stage: "write" });
              if (next) setRecord(next);
            }}>Ẩn mẫu và viết lại</Button></>}
        </div>
        <button class="link-btn" type="button" onClick={() => goTo("finish")}>Bỏ qua phần viết hôm nay</button>
      </Card>}

      {stage === "finish" && <Card class="guided-finish" data-testid="guided-finish">
        <div class="guided-kicker">CHỐT BUỔI</div>
        <h3 class="h3">Cậu đã học đến đây. Bài sau không bị khóa vì một lỗi.</h3>
        <p class="muted">“Đã học” ghi nhận buổi học đã đi qua; app không gọi đó là đã thuộc hoàn toàn. Phần chưa luyện sẽ tách riêng để ôn lại.</p>
        <div class="guided-skill-summary">
          {(Object.keys(SKILL_LABEL) as LessonSkill[]).map((skill) => {
            const done = !!record?.skillsPracticed.includes(skill);
            return <div key={skill} class={cls("guided-skill", done ? "practiced" : "pending")}><span>{done ? "✓" : "·"}</span><b>{SKILL_LABEL[skill]}</b><small>{done ? (skill === "speak" ? "đã tự luyện · chưa chấm" : "đã luyện") : "chưa luyện / chưa có mẫu chuẩn"}</small></div>;
          })}
        </div>
        <div class="guided-footer"><span class="muted">Nghe vẫn để “chưa luyện” cho đến khi có audio được kiểm duyệt.</span>
          {record?.status === "studied" ? <Button kind="green" onClick={() => go(n < 19 ? `/class/${n + 1}` : "/lessons")}>{n < 19 ? `Học bài ${n + 1}` : "Về danh sách bài"}</Button>
            : <Button kind="primary" onClick={finish}>Ghi nhận buổi học</Button>}
        </div>
        <Button kind="ghost" onClick={() => go(`/write/${n}`)}>Luyện viết riêng toàn bộ từ bài {n}</Button>
      </Card>}

      {storageError && <p class="guided-error" role="alert">{storageError}</p>}
      <div class="guided-bottom-links">
        {stageIndex > 0 && <Button kind="ghost" onClick={() => { const prev = STAGES[stageIndex - 1].id; setStage(prev); void save({ stage: prev }); }}>‹ Bước trước</Button>}
        <Button kind="ghost" onClick={() => go("/lessons")}>Lưu lại và về danh sách bài</Button>
      </div>
    </div>
  );
}
