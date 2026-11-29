/** Siêu dữ liệu bài — luôn có trong bundle. Dữ liệu đầy đủ cấp 4+ tải lười từ public/data/hskN.json. */
export type LessonMeta = { id: number; level: number; levelLesson: number; titleZh: string; titleVi: string; wordCount: number };
export const LESSON_META: LessonMeta[] = 
[
 {
  "id": 55,
  "level": 4,
  "levelLesson": 1,
  "titleZh": "简单的爱情",
  "titleVi": "Tình yêu giản dị",
  "wordCount": 36
 },
 {
  "id": 56,
  "level": 4,
  "levelLesson": 2,
  "titleZh": "真正的朋友",
  "titleVi": "Người bạn chân chính",
  "wordCount": 35
 },
 {
  "id": 57,
  "level": 4,
  "levelLesson": 3,
  "titleZh": "经理对我印象不错",
  "titleVi": "Giám đốc có ấn tượng tốt về tôi",
  "wordCount": 34
 },
 {
  "id": 58,
  "level": 4,
  "levelLesson": 4,
  "titleZh": "不要太着急赚钱",
  "titleVi": "Đừng vội kiếm tiền quá",
  "wordCount": 33
 },
 {
  "id": 59,
  "level": 4,
  "levelLesson": 5,
  "titleZh": "只买对的，不买贵的",
  "titleVi": "Chỉ mua thứ phù hợp, không mua thứ đắt",
  "wordCount": 35
 },
 {
  "id": 60,
  "level": 4,
  "levelLesson": 6,
  "titleZh": "一分钱一分货",
  "titleVi": "Tiền nào của nấy",
  "wordCount": 36
 },
 {
  "id": 61,
  "level": 4,
  "levelLesson": 7,
  "titleZh": "最好的医生是自己",
  "titleVi": "Bác sĩ tốt nhất chính là bản thân",
  "wordCount": 37
 },
 {
  "id": 62,
  "level": 4,
  "levelLesson": 8,
  "titleZh": "生活中不缺少美",
  "titleVi": "Trong đời sống không thiếu cái đẹp",
  "wordCount": 36
 },
 {
  "id": 63,
  "level": 4,
  "levelLesson": 9,
  "titleZh": "阳光总在风雨后",
  "titleVi": "Ánh nắng luôn đến sau mưa gió",
  "wordCount": 34
 },
 {
  "id": 64,
  "level": 4,
  "levelLesson": 10,
  "titleZh": "幸福的标准",
  "titleVi": "Tiêu chuẩn hạnh phúc",
  "wordCount": 30
 },
 {
  "id": 65,
  "level": 4,
  "levelLesson": 11,
  "titleZh": "读书好，读好书，好读书",
  "titleVi": "Đọc sách là tốt, hãy đọc sách hay, và hãy yêu việc đọc",
  "wordCount": 36
 },
 {
  "id": 66,
  "level": 4,
  "levelLesson": 12,
  "titleZh": "用心发现世界",
  "titleVi": "Dùng cả tấm lòng để khám phá thế giới",
  "wordCount": 37
 },
 {
  "id": 67,
  "level": 4,
  "levelLesson": 13,
  "titleZh": "喝着茶看京剧",
  "titleVi": "Vừa uống trà vừa xem Kinh kịch",
  "wordCount": 36
 },
 {
  "id": 68,
  "level": 4,
  "levelLesson": 14,
  "titleZh": "保护地球母亲",
  "titleVi": "Bảo vệ mẹ Trái Đất",
  "wordCount": 36
 },
 {
  "id": 69,
  "level": 4,
  "levelLesson": 15,
  "titleZh": "教育孩子的艺术",
  "titleVi": "Nghệ thuật giáo dục con cái",
  "wordCount": 31
 },
 {
  "id": 70,
  "level": 4,
  "levelLesson": 16,
  "titleZh": "生活可以更美好",
  "titleVi": "Cuộc sống có thể đẹp hơn",
  "wordCount": 34
 },
 {
  "id": 71,
  "level": 4,
  "levelLesson": 17,
  "titleZh": "人与自然",
  "titleVi": "Con người và thiên nhiên",
  "wordCount": 37
 },
 {
  "id": 72,
  "level": 4,
  "levelLesson": 18,
  "titleZh": "科技与世界",
  "titleVi": "Khoa học kỹ thuật và thế giới",
  "wordCount": 37
 },
 {
  "id": 73,
  "level": 4,
  "levelLesson": 19,
  "titleZh": "生活的味道",
  "titleVi": "Hương vị cuộc sống",
  "wordCount": 35
 },
 {
  "id": 74,
  "level": 4,
  "levelLesson": 20,
  "titleZh": "路上的风景",
  "titleVi": "Phong cảnh dọc đường",
  "wordCount": 32
 }
];
export const LEVEL_DATA_URL: Record<number, string> = { 4: "./data/hsk4.json" };
export const CATALOG_MAX_ID = Math.max(54, ...LESSON_META.map((l) => l.id));
