# Miaozi — HSK (luyện viết + kiểm tra)

PWA luyện viết chữ Hán theo bài HSK 1–6 và kiểm tra, giao diện tiếng Việt. Live: https://tieuly1370-hub.github.io/
**Tài liệu kiến trúc cho người / AI làm tiếp: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).**

## 2.14.0 — bài khóa HSK 1 có hướng dẫn (bản thử)

- Bài HSK 1 mở vào flow bài khóa có hướng dẫn: mục tiêu → đọc → tự luyện nói → viết bằng bút cảm ứng → chốt buổi; lỗi riêng không buộc học lại toàn bài.
- Pinyin bật/tắt ngay trong bài. Bước nghe báo thiếu audio đã xác minh và không tính là đã luyện nghe; bước nói không chấm phát âm.
- Tiến độ bài khóa và bản vẽ lưu ở IndexedDB key `guidedCourse`, được đưa vào JSON export/import hiện có và không tự đồng bộ Drive.
- Dữ liệu HSK 1 kế thừa đang chờ xác minh nguồn/giấy phép; xem [`docs/CONTENT_SOURCE_LEDGER.md`](docs/CONTENT_SOURCE_LEDGER.md). Flow này chưa phải bản phát hành nội dung HSK chính thức.

## 2.13.0 — kế hoạch học cá nhân 36 tháng

- Tab **Gia sư** mở lộ trình tham khảo HSK 3.0 cấp 4 trong 36 tháng, lịch tuần 4 giờ mặc định, check-in thời gian/năng lượng và giai đoạn theo tháng.
- Lịch mặc định: T2/T3/T5/T6 mỗi buổi 30 phút; T7 hai phần 60 phút, nghỉ 15 phút; T4 và CN chỉ dùng làm ngày bù tùy chọn.
- Phiên học lưu giờ tập trung người học tự ghi, kỹ năng thực sự đã luyện và trạng thái riêng. Học bù nối buổi gốc, tối đa 30 phút, 2 phiên/tuần và không tự sinh bài nợ.
- Kế hoạch nằm trong IndexedDB ở khóa `studyPlan`; không thêm vào danh sách đồng bộ Drive. Dữ liệu vẫn nằm trong JSON xuất/nhập hiện có.
- Chưa gắn dataset/audio mới, mốc từ vựng chính thức, bài đánh giá đầu vào hay dự đoán đỗ. Các bài học hiện có mở ở tab **Bài học**.

## 2.12.0 — HSK 7–9 phần 4 (hết dải)

- Thêm **HSK 7–9 · Phần 4**: 43 bài (id 324–366), 1070 từ mới và 129 câu ví dụ, hết danh sách đã lọc (bắt đầu từ 乡亲, kết thúc ở 领军).
- Dữ liệu ở `public/data/hsk10.json`, chỉ tải khi mở cấp/bài này.
- Trang chính: đủ bốn phần HSK 7–9, đã gỡ thẻ «phần còn lại».

## 2.11.0 — HSK 7–9 phần 3

- Thêm **HSK 7–9 · Phần 3**: 40 bài (id 284–323), 1000 từ mới và 120 câu ví dụ, tiếp theo danh sách đã lọc của phần 2 (bắt đầu từ 荧光).
- Dữ liệu ở `public/data/hsk9.json`, chỉ tải khi mở cấp/bài này.
- Trang chính: phần 1, 2 và 3 mở được; phần còn lại hiện «Sắp có».

## 2.10.0 — HSK 7–9 phần 2

- Thêm **HSK 7–9 · Phần 2**: 40 bài (id 244–283), 1000 từ mới và 120 câu ví dụ, tiếp theo danh sách đã lọc của phần 1 (bắt đầu từ 招牌).
- Dữ liệu ở `public/data/hsk8.json`, chỉ tải khi mở cấp/bài này.
- Trang chính: phần 1 và phần 2 mở được; phần còn lại hiện «Sắp có».

## 2.9.0 — HSK 7–9 phần 1

- Thêm **HSK 7–9 · Phần 1**: 40 bài (id 204–243), 1000 từ mới và 120 câu ví dụ.
- Nguồn: đề cương HSK 3.0 cấp 7–9 (nihaolearn `hsk-3.0-level-7.tsv`, 5606 từ), bỏ 1536 từ đã dạy ở Miaozi HSK 1–6, lấy 1000 từ mới đầu tiên (bắt đầu từ 及).
- Dữ liệu đầy đủ nằm ở `public/data/hsk7.json`, chỉ tải khi mở cấp/bài này (cùng kiểu tải lười với HSK 4–6).
- Trang chính: HSK 7–9 phần 1 mở được; phần còn lại (khoảng 3070 từ, 4 đợt nữa) hiện «Sắp có». Không còn thẻ HSK 8 / HSK 9 riêng, vì đề cương 3.0 gộp 7–9 thành một dải.

## 2.8.0 — thêm HSK 6

- 93 bài (id 111–203), 2325 từ mới, 279 câu ví dụ. Nguồn: đề cương HSK 2.0 chính thức (2500 từ mới của cấp 6), bỏ 175 từ đã dạy ở HSK 1–5, chia đều 25 từ/bài, xếp theo thứ tự đề cương (không phải bài giáo trình Standard Course).
- Dữ liệu đầy đủ nằm ở `public/data/hsk6.json`, chỉ tải khi mở cấp/bài HSK 6 (cùng kiểu tải lười với HSK 4 và 5).
- Âm thanh edge-tts (zh-CN-XiaoxiaoNeural), file `w6-` / `s6-`.
- Trang chính: HSK 6 mở được; HSK 7 đến HSK 9 hiện «Sắp có».

## 2.7.0 — thêm HSK 5
- **HSK 5** (Giáo trình chuẩn HSK 5 上+下, 36 bài = id toàn cục 75–110): 1387 từ (New Word + từ ngoài đề cương + từ ghép từ chữ đã học, bỏ tên riêng), 108 câu, 651 chữ mới (Hán Việt + cấu tạo/mẹo, nét chữ). Từ vựng: [joelypoley/hsk_standard_course_vocab](https://github.com/joelypoley/hsk_standard_course_vocab). Đã sửa OCR: 工人, 何况, 赏心悦目, 尽力; dạng ngoặc (躲)藏, 尽(力)… Nghĩa tiếng Việt và câu ví dụ do Miaozi tự soạn. Âm thanh edge-tts (zh-CN-XiaoxiaoNeural), file `w5-` / `s5-`.
- Dữ liệu đầy đủ nằm ở `public/data/hsk5.json`, chỉ tải khi mở cấp/bài HSK 5 (cùng kiểu tải lười với HSK 4).
- Trang chính: HSK 5 mở được; HSK 6 đến HSK 9 hiện «Sắp có».
- Kiểm thử: `python3 scripts/test_v24.py` + unit test như bản 2.6.

## 2.6.0 — thêm HSK 4, tải lười dữ liệu theo cấp
- **HSK 4** (Giáo trình chuẩn HSK 4 上+下, 20 bài = id toàn cục 55–74): 697 từ (New Word + từ ngoài đề cương + từ ghép từ chữ đã học, bỏ tên riêng và mục bổ sung không gắn bài), 60 câu, 441 chữ mới (Hán Việt + cấu tạo/mẹo, nét chữ). Từ vựng: [joelypoley/hsk_standard_course_vocab](https://github.com/joelypoley/hsk_standard_course_vocab). Đã sửa OCR: 赢, 内容, 丢; 勺（子）/袋（子）; pinyin 弹钢琴 tán gāngqín. Nghĩa tiếng Việt và câu ví dụ do Miaozi tự soạn. Âm thanh edge-tts (zh-CN-XiaoxiaoNeural).
- **Tải lười:** dữ liệu đầy đủ HSK 4 nằm ở `public/data/hsk4.json`, chỉ tải khi mở cấp/bài HSK 4 (âm thanh và nét chữ vốn chỉ tải khi dùng). HSK 1–3 vẫn trong bundle.
- Trang chính: HSK 4 mở được; HSK 5 đến HSK 9 hiện «Sắp có».
- Kiểm thử: `python3 scripts/test_v24.py` + unit test như bản 2.5.

## 2.5.0 — Hoàn thành bài rõ trên điện thoại, thêm HSK 3
- **Hoàn thành bài:** nút «Hoàn thành bài» đặt ở cuối màn Viết (hiện cả trên điện thoại; trước đây nút nằm ở cột danh sách từ, chỉ hiện trên máy tính bảng ngang). Có thể bấm «Bỏ đánh dấu». Danh sách bài vẫn hiện ✓ Đã xong.
- Bài tính là xong khi: bấm Hoàn thành bài, hoặc viết đạt hết từ, hoặc đã xong 6 mục bản cũ. Nếu bỏ tick, mốc bỏ tick mới hơn thắng (kể cả khi đã viết hết từ).
- **Đồng bộ:** `doneLessons` / `undoneLessons` gộp theo từng bài, mốc thời gian mới hơn thắng. Máy cũ không có `undoneLessons` vẫn gộp được. Đánh dấu lại sau khi bỏ tick cũng đồng bộ đúng.
- **HSK 3** (Giáo trình chuẩn HSK 3, 20 bài = id toàn cục 35–54): 346 từ, 60 câu, 255 chữ mới (Hán Việt soát tay, cấu tạo/mẹo Make Me a Hanzi, nét chữ). Từ vựng: [joelypoley/hsk_standard_course_vocab](https://github.com/joelypoley/hsk_standard_course_vocab) (New Word + từ ngoài đề cương + từ ghép từ chữ đã học, bỏ tên riêng). Đã sửa OCR: 啊, 地, 才, pinyin 还 huán / 西 xī / 教 jiāo. Nghĩa tiếng Việt và câu ví dụ do Miaozi tự soạn. Âm thanh edge-tts (zh-CN-XiaoxiaoNeural).
- Trang chính: HSK 3 mở được; HSK 4 / 5 / 6 hiện «Sắp có».
- Kiểm thử: `python3 scripts/test_v24.py` + `node --experimental-strip-types tests/*.test.ts`.

## 2.4.0 — bản gọn: Bài học · Kiểm tra · Cài đặt, thêm HSK 2, chấm viết chặt
- **Điều hướng gọn:** trang chính là HSK 1 / HSK 2 / HSK 3 (Sắp có) dạng xổ → bấm bài → màn Viết của bài. Thanh dưới chỉ 3 tab:
  Bài học, Kiểm tra, Cài đặt. Không khoá bài. Các phần cũ (lộ trình, 6 mục, luyện thêm, bộ thủ, giáo trình…) ẩn khỏi điều hướng, code vẫn giữ.
- **Ẩn** streak, chế độ (Công ty / Nhà), giờ nhắc học, thưởng tuần. Xưng hô chủ/cậu vẫn đổi trong Cài đặt.
- **Màn Viết sắp lại:** thẻ chữ = chữ + **Nghe** (chạm lại trong 4 giây → nghe chậm) + "Nghe <từ>" + Khó; dưới ô viết là hàng công cụ
  (Hoàn tác · Viết lại · Xem mẫu · Ẩn mẫu); hàng chuyển từ riêng (‹ Trước / Từ tiếp ›); PDF và Ghi chú tay là link nhỏ ở cuối;
  nút "Đánh dấu đã học xong bài".
- **Kiểm tra:** chọn cấp + tuần (3 bài xong gần nhất) / tháng / từng bài; **chỉ lấy bài đã học xong**; các dạng: nghe chọn chữ (chữ dễ nhầm),
  nghe/đọc xếp câu, chọn nghĩa, viết. Không có câu Nói.
- **Chấm viết chặt** khi Ẩn mẫu và trong Kiểm tra: từng nét phải đúng vùng, các thành phần của chữ đúng vị trí và tỉ lệ
  (`src/v2/strictGrade.ts`). Viết có mẫu vẫn khoan dung như cũ.
- **HSK 2** (theo HSK Standard Course 2, 15 bài = bài toàn cục 20–34): 172 từ, 45 câu, 101 chữ mới (Hán Việt, cấu tạo, mẹo nhớ, nét),
  âm thanh edge-tts + audit Whisper. Từ vựng: [joelypoley/hsk_standard_course_vocab](https://github.com/joelypoley/hsk_standard_course_vocab);
  nghĩa tiếng Việt và câu ví dụ do Miaozi tự soạn; mẹo nhớ HSK 2 sinh theo mẫu từ cấu tạo Make Me a Hanzi.
- Sửa âm 很 (trước bị đọc như 哼). Dữ liệu cũ trong IndexedDB `lohan` giữ nguyên; thêm `v2.doneLessons` (gộp kiểu hợp khi đồng bộ).
- Kiểm thử: `python3 scripts/test_v24.py` (Playwright) + `node --experimental-strip-types tests/*.test.ts` (xem docs).

Web app (PWA) học tiếng Trung HSK1 cùng gia sư mèo **Miao**. Học trên Nhai HSK, tổng hợp – ôn – kiểm tra – kỷ luật ở Miaozi. Tiếng Việt, chạy trên máy, miễn phí.

## 2.1.0 — sửa theo góp ý: 3 chế độ, không chờ thi lại, Streak, Luyện thêm, đồng bộ Drive

- **Bài nghe trợ từ (吗 呢 吧 了 的 们 上):** âm đọc cả cụm (好吗, 你呢…) nên câu hỏi và phương án cũng là cả cụm, chỉ khác đúng chữ cần nghe (`CARRIER` trong `src/gate.ts`, khớp `public/audio/index.json` trường `c`). Không bắt nói riêng một trợ từ.
- **Chế độ:** chỉ còn 🏢 Công ty (giao diện bình thường, gợi ý mục 2/3/6A, tự phát cách 2 s + ẩn pinyin), 🔋 Cạn pin (3 lượt/tuần, reset thứ Hai) và 🛌 Xin nghỉ. Không chọn → tự gợi ý mục tiếp theo. Ngày đã chọn Tiêu chuẩn/Bứt phá được chuyển thành "không chọn".
- **Xin nghỉ:** không đứt chuỗi; lần mở app sau đó sinh chép phạt: chưa có phạt → 5 từ của bài gần nhất; đang có phạt → thêm 5 từ; tổng ≤ số từ mới của bài (`offPenaltyWords` trong `src/v2/queue.ts`).
- **Không làm mờ mục;** mục gợi ý lấp lánh (tắt hiệu ứng khi máy bật giảm chuyển động).
- **Bỏ mọi thời gian chờ thi lại** (mục 3, 6A/6B, tuần, tháng, thi vượt bài).
- **Thanh dưới:** Hôm nay · Viết · BÀI HỌC (nút giữa) · Luyện thêm · Cài đặt. Luyện thêm = shadowing Nhai, dịch, đọc hiểu, kiểm tra.
- **Streak** (`#/streak`, mở từ chuỗi ở Hôm nay hoặc Cài đặt): chỉ lịch ngày học / xin nghỉ / bỏ lỡ + chuỗi hiện tại, dài nhất.
- **Bộ phát chung** (`src/audio.ts`): một âm tại một thời điểm, thanh nổi Tạm dừng/Tiếp/Dừng, chuỗi tự phát dừng được.
- **Nói:** nghe liên tục tới khi im 2,5 s sau khi nói (không dừng trước 3 s, tối đa 15 s) hoặc bấm "Xong"; Android tự kết thúc thì mở lại (`src/v2/speakTiming.ts`, `src/v2/listen.ts`).
- **Báo cáo điểm yếu** thứ Hai ở Hôm nay: chữ sai nhiều nhất 7 ngày, kỹ năng yếu nhất (từ bài 6A/6B/tuần/tháng); Miao giao chép phạt ≤ 5 chữ sai nhiều nhất.
- **Tải nhanh:** các trang tải lười; gói đầu 717.74 kB (gzip 277.74) → ~206 kB (gzip ~67).
- **Đồng bộ Google Drive** (`src/sync/`): Google Identity Services + Drive REST, phạm vi `drive.appdata`, file `miaozi-sync.json` trong thư mục ẩn của app. Gộp: từng bản ghi bản mới hơn thắng, chuỗi/lịch sử hợp lại, mục đã xong giữ xong. Client ID ở `src/sync/config.ts`; origin được phép: `https://tieuly1370-hub.github.io`, `http://localhost:5173`. Không có máy chủ nên token sống ~1 giờ; hết hạn thì bấm "Đồng bộ ngay".
- Kiểm thử: `node --experimental-strip-types tests/{queue,speak_timing,merge}.test.ts`; `npx esbuild tests/carrier.test.ts --bundle --platform=node --format=esm --outfile=/tmp/c.mjs && node /tmp/c.mjs`; Playwright `scripts/test_v21.py` (thay `test_v2.py`).

## 2.0.0 — Miaozi: 6 mục / bài, 4 chế độ, Smart Queue

- Đổi tên Lò Hán → **Miaozi**, gia sư Miêu → **Miao** (mèo SVG tự vẽ, icon PWA tạo từ SVG). Dữ liệu IndexedDB giữ nguyên tên cũ `lohan` để không mất tiến độ.
- Mỗi bài 6 mục cố định (S1 0%, S2 25%, S3 25%, S4 20%, S5 15%, 6A 7,5%, 6B 7,5%), mục sáng/mờ theo chế độ, nút “Đánh dấu hoàn thành” chỉ bật khi đạt điều kiện (ghi rõ trên từng mục), thanh 6 ô + thanh %.
- 4 chế độ: Công ty (xám/trắng, không mèo, chỉ mục 2/3/6A, phát audio tự động 2 giây, ẩn/hiện pinyin), Cạn pin (3 lượt/tuần, reset thứ Hai), Tiêu chuẩn, Bứt phá (+ dịch, bài đọc, shadowing chung).
- Bỏ qua mục → “nợ” hạn Chủ nhật; quá hạn → chép phạt + khóa bài sau. Hôm nay bận (2 lần/tuần, không đứt chuỗi). Thi vượt bài (≥ 85%). Kiểm tra tuần (Chủ nhật) + tháng (tuần cuối tháng, toàn bộ từ đầu HSK1). Lịch tháng có màu chế độ, phút học, ghi chú ngày.
- Bài đọc tự soạn theo cấp (`src/data/reading.ts`, kiểm bằng `scripts/v2/check_reading.mjs`), phân tích 278 chữ HSK1 (`src/data/hanziInfo.ts`) + link Nhai `/hanzi/<chữ>`, chấm câu theo luật (`src/v2/grader.ts`).
- Sửa chấm nói (`src/v2/speakScore.ts`, `src/v2/listen.ts`): so pinyin không dấu có căn chỉnh, chấp nhận phồn thể/dấu câu/số/đồng âm, hiện chữ máy nghe được; thanh điệu đo bằng YIN chỉ để tham khảo. Android: không thu âm song song với nhận giọng.
- Viết: cho sai tối đa 5 nét/chữ, nút Ẩn nét mẫu, trạng thái viết lưu trong store (sang Ghi chú tay không mất). Chép phạt không bắt PDF, có ẩn/hiện chữ mẫu. Thi lại sau 10 phút.
- Test: `node --experimental-strip-types tests/{queue,grader,speech,yin_tts,yin_words}.test.ts`, `scripts/test_v2.py` (cần `npx vite preview --port 4173`).


## 1.2.0 — Lộ trình + gia sư, học trên Nhai HSK, cổng 4 kỹ năng

- Nội dung học dẫn sang Nhai HSK (https://nhaihsk.com): từ vựng/ngữ pháp HSK1 (`/course/hsk1?skill=vocab|grammar`), phân tích chữ (`/hanzi`), bài khoá (`/reading`), shadowing (`/shadowing`), ôn tập (`/review`), pinyin (`/pinyin`), bộ thủ (`/radicals`), thi chứng chỉ (`/certificate-test`). Có ô ghim link đúng bài Nhai cho từng bài.
- Bước Nhai trong Hôm nay: phải mở link và ở lại ≥ nửa thời gian mới bấm được "Đã học xong".
- Cổng qua bài (`src/gate.ts`, `src/pages/exam.tsx`): Nghe, Đọc, Nói, Viết thi riêng; mỗi kỹ năng ≥ 80% đúng ngay lần đầu; Viết = viết lại toàn bộ từ của bài từ trí nhớ (không pinyin, không nét mờ, không gợi ý; sai > 1 nét/chữ = trượt câu), đúng 100%, sai 2 lần → chép phạt 10 lần + thi lại ngày mai; có bốc ngẫu nhiên từ bài cũ. Phương án gài: chữ na ná, cùng âm khác thanh; ghép câu có mảnh gài; giới hạn thời gian và số lần nghe; câu sai quay lại sau, không làm lại ngay. Nói chỉ hiện tiếng Việt, cần Chrome/Edge (không có nhận giọng nói thì "đang chờ", không bỏ qua được).
- Ca học chỉ được tính khi kiểm tra cuối ca đạt (`/check/morning`, `/check/evening`, `/check/weekly`). Ngày học của bài chỉ sang ngày tiếp khi cả hai kiểm tra ca đạt.
- Chuyển dữ liệu: cổng bài cũ bị đặt lại (điểm cũ lưu ở `legacyPassed`), thẻ ôn/sổ lỗi/chuỗi giữ nguyên.
- Miao nói giọng gắt, ngắn, chỉ khen khi đạt.
- Test: `scripts/test_v12.py` (cần `npx vite preview --port 4173`).

## Dùng

- Mở trang, cài ra màn hình chính trên điện thoại / tablet.
- Trên máy công ty: mở bằng trình duyệt, bật **Chế độ công ty**.
- Xuất/nhập JSON để chuyển tiến độ giữa các máy.
- Lần đầu nên bấm **Tải dữ liệu ngoại tuyến** (trong Thêm) để lưu âm thanh và nét chữ.

## Lộ trình

1. Tuần 0 — Nền móng (pinyin, thanh điệu, 8 nét, bộ thủ).
2. Mỗi bài 3 ngày: xem video + từ mới → luyện chữ → câu + kiểm tra.
3. Bài sau chỉ mở khi kiểm tra ≥ 80%, có phần nhận mặt chữ **không pinyin**.
4. Hết 15 bài: tuần ôn + 2 đề thi thử (nghe + đọc).

## Lịch mặc định

- T2–T6 sáng: nghe + đọc, tối thiểu 30 phút (tối đa 120).
- T2–T6 21:00–21:30: nói + viết (tablet).
- T7: học bù / ôn nhẹ 15 phút nếu không nợ bài.
- CN: nghỉ, tối 20:00 kiểm tra tuần 20 phút.

Chuỗi ngày: ngày nghỉ không phá chuỗi; học bù trong 48 giờ vẫn giữ chuỗi. Buổi chỉ tính khi làm đủ thời gian thật (không idle) và đúng ≥ 70%.

## Phát triển

```bash
npm install
npm run dev
npm run build
npm run preview
```

Tạo lại audio: `python3 scripts/gen_audio.py` rồi `python3 scripts/gen_audio2.py` (cần `edge-tts`).

Pinyin + Giáo trình: sửa `scripts/textbook_src.py`, chạy `python3 -c "import json,sys; sys.path.insert(0,'scripts'); import textbook_src as t; json.dump(t.T, open('scripts/textbook-src.json','w'), ensure_ascii=False)"` rồi `node --experimental-strip-types scripts/build_content.mjs`.

Font PDF (`public/fonts`): Noto Sans (tiếng Việt) + Noto Sans CJK SC cắt theo chữ dùng trong app, chỉ tải khi xuất PDF.

## 1.1.0

- Sửa pinyin câu (thanh nhẹ, 儿化, biến điệu 一/不), âm đơn chữ đa âm / trợ từ.
- Viết: mỗi chữ một ô, có Viết lại / Xem mẫu.
- PDF: font tiếng Việt + chữ Hán vẽ từ dữ liệu nét, hộp chọn kiểu ô / số ô / chữ mờ / thứ tự nét.
- Tự phát âm khi sang từ/câu mới (tắt trong Cài đặt).
- Chép phạt làm lại; sửa lỗi chọn 1 bị chọn cả 4.
- Giáo trình 15 bài, tra từ HSK1, kế hoạch hôm nay từng bước.
- Có bản mới → hiện nút “Tải lại”.
