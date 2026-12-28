import { CatcherSettings, QuizQuestion } from '../types/game';

export const DEFAULT_STUDENT_NAMES: string[] = [
  'Nguyễn Minh Anh',
  'Trần Gia Bảo',
  'Lê Hoàng Nam',
  'Phạm Ngọc Linh',
  'Hoàng Đức Huy',
  'Vũ Khánh Vy',
  'Đặng Tuấn Kiệt',
  'Bùi Phương Thảo',
  'Đỗ Quang Minh',
  'Hồ Bảo Trâm',
  'Ngô Gia Hân',
  'Dương Hải Đăng',
  'Lý Minh Khang',
  'Phan Thanh Trúc',
  'Võ Anh Tuấn',
  'Trịnh Quỳnh Anh',
  'Đinh Nhật Minh',
  'Trương Ngọc Diệp',
  'Lưu Chí Dũng',
  'Mai Lan Hương',
  'Hà Trọng Phúc',
  'Tạ Bảo Ngọc',
  'Cao Đức Anh',
  'Chu Thùy Dung',
  'Đoàn Quốc Khánh',
  'Tô Minh Thư',
  'Lương Gia Hưng',
  'Kiều Yến Nhi',
  'Thái Minh Quân',
  'Văn Tú Anh',
];

export const DEFAULT_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-1',
    tag: 'Toán & Đếm số',
    q: 'Có 3 quả táo, mẹ cho thêm 2 quả táo nữa. Hỏi tất cả có mấy quả táo?',
    options: ['A. 4 quả', 'B. 5 quả', 'C. 6 quả'],
    answer: 1,
  },
  {
    id: 'q-2',
    tag: 'Toán & Đếm số',
    q: 'Con mèo có mấy cái chân?',
    options: ['A. 2 cái', 'B. 4 cái', 'C. 6 cái'],
    answer: 1,
  },
  {
    id: 'q-3',
    tag: 'Toán & Đếm số',
    q: 'Trong các số sau, số nào lớn nhất?',
    options: ['A. Số 7', 'B. Số 3', 'C. Số 9'],
    answer: 2,
  },
  {
    id: 'q-4',
    tag: 'Toán & Hình học',
    q: 'Cái bánh chưng thường có hình gì?',
    options: ['A. Hình tròn', 'B. Hình vuông', 'C. Hình tam giác'],
    answer: 1,
  },
  {
    id: 'q-5',
    tag: 'Tiếng Việt & Đố vui',
    q: 'Con gì kêu "ò ó o" để gọi mọi người dậy vào buổi sáng?',
    options: ['A. Con gà trống', 'B. Con vịt', 'C. Con chó'],
    answer: 0,
  },
  {
    id: 'q-6',
    tag: 'Tiếng Việt & Đố vui',
    q: 'Điền chữ cái còn thiếu vào chỗ trống: "C__ cá"',
    options: ['A. u', 'B. o', 'C. a'],
    answer: 1,
  },
  {
    id: 'q-7',
    tag: 'Tiếng Việt & Đố vui',
    q: 'Đâu là tên một loại quả màu vàng, ăn ngọt và khỉ rất thích?',
    options: ['A. Quả chanh', 'B. Quả dưa hấu', 'C. Quả chuối'],
    answer: 2,
  },
  {
    id: 'q-8',
    tag: 'Tự nhiên & Kỹ năng',
    q: 'Khi thấy đèn giao thông màu ĐỎ, chúng ta phải làm gì?',
    options: ['A. Dừng lại', 'B. Đi tiếp thật nhanh', 'C. Vừa đi vừa nhảy'],
    answer: 0,
  },
  {
    id: 'q-9',
    tag: 'Tự nhiên & Kỹ năng',
    q: 'Bộ phận nào trên khuôn mặt giúp chúng ta NGHE được âm thanh?',
    options: ['A. Cái mũi', 'B. Đôi tai', 'C. Đôi mắt'],
    answer: 1,
  },
  {
    id: 'q-10',
    tag: 'Tự nhiên & Kỹ năng',
    q: 'Trước khi ăn cơm, các bé ngoan cần làm gì?',
    options: ['A. Chơi điện thoại', 'B. Chạy quanh nhà', 'C. Rửa tay sạch sẽ'],
    answer: 2,
  },
];

export const FUN_CHALLENGES: string[] = [
  'Kêu "be be" thật to 3 lần!',
  'Cười thật tươi và vỗ tay 3 cái!',
  'Nhảy lò cò tại chỗ 2 cái!',
  'Làm động tác tai thỏ thật đáng yêu!',
];

export const DEFAULT_CATCHER_SETTINGS: CatcherSettings = {
  runSpeed: 3,
  catchDurationSec: 2,
};

export const CATCHER_SPEED_PRESETS: Record<
  1 | 2 | 3 | 4 | 5,
  { label: string; stepMs: number; goatBoost: number }
> = {
  1: { label: 'Rất chậm', stepMs: 460, goatBoost: 1.3 },
  2: { label: 'Chậm', stepMs: 330, goatBoost: 1.7 },
  3: { label: 'Vừa phải', stepMs: 210, goatBoost: 2.1 },
  4: { label: 'Nhanh', stepMs: 140, goatBoost: 2.6 },
  5: { label: 'Siêu nhanh', stepMs: 95, goatBoost: 3.2 },
};

const STORAGE_STUDENTS_KEY = 'bm_bat_de_students_v1';
const STORAGE_QUESTIONS_KEY = 'bm_bat_de_questions_v1';
const STORAGE_CATCHER_KEY = 'bm_bat_de_catcher_settings_v1';

export function loadCatcherSettings(): CatcherSettings {
  try {
    const raw = localStorage.getItem(STORAGE_CATCHER_KEY);
    if (!raw) return { ...DEFAULT_CATCHER_SETTINGS };
    const parsed = JSON.parse(raw);
    const speed = Number(parsed?.runSpeed);
    const dur = Number(parsed?.catchDurationSec);
    const validSpeed =
      speed >= 1 && speed <= 5
        ? (Math.round(speed) as 1 | 2 | 3 | 4 | 5)
        : DEFAULT_CATCHER_SETTINGS.runSpeed;
    const validDur =
      Number.isFinite(dur) && dur >= 0.5 && dur <= 20
        ? Math.round(dur * 2) / 2
        : DEFAULT_CATCHER_SETTINGS.catchDurationSec;
    return { runSpeed: validSpeed, catchDurationSec: validDur };
  } catch {
    return { ...DEFAULT_CATCHER_SETTINGS };
  }
}

export function saveCatcherSettings(settings: CatcherSettings): void {
  try {
    localStorage.setItem(STORAGE_CATCHER_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function loadStudents(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_STUDENTS_KEY);
    if (!raw) return [...DEFAULT_STUDENT_NAMES];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((s) => String(s).trim()).filter(Boolean);
    }
  } catch {
    // ignore storage errors
  }
  return [...DEFAULT_STUDENT_NAMES];
}

export function saveStudents(names: string[]): void {
  try {
    localStorage.setItem(STORAGE_STUDENTS_KEY, JSON.stringify(names));
  } catch {
    // ignore storage errors
  }
}

export function loadQuestions(): QuizQuestion[] {
  try {
    const raw = localStorage.getItem(STORAGE_QUESTIONS_KEY);
    if (!raw) return DEFAULT_QUESTIONS.map((q) => ({ ...q, options: [...q.options] as [string, string, string] }));
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_QUESTIONS.map((q) => ({ ...q, options: [...q.options] as [string, string, string] }));
}

export function saveQuestions(questions: QuizQuestion[]): void {
  try {
    localStorage.setItem(STORAGE_QUESTIONS_KEY, JSON.stringify(questions));
  } catch {
    // ignore storage errors
  }
}
