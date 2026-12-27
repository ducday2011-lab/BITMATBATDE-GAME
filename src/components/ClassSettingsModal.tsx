import { useState } from 'react';
import { Plus, RotateCcw, Save, Trash2, Users, BookOpen, X } from 'lucide-react';
import { QuizQuestion } from '../types/game';
import { DEFAULT_QUESTIONS, DEFAULT_STUDENT_NAMES } from '../data/defaultData';

interface ClassSettingsModalProps {
  students: string[];
  questions: QuizQuestion[];
  onSave: (students: string[], questions: QuizQuestion[]) => void;
  onClose: () => void;
}

export function ClassSettingsModal({
  students,
  questions,
  onSave,
  onClose,
}: ClassSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'students' | 'questions'>('students');
  const [studentsText, setStudentsText] = useState(() => students.join('\n'));
  const [draftQuestions, setDraftQuestions] = useState<QuizQuestion[]>(() =>
    questions.map((q) => ({ ...q, options: [...q.options] as [string, string, string] }))
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const parsedStudentCount = studentsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean).length;

  const handleUpdateQuestion = (
    idx: number,
    patch: Partial<QuizQuestion>
  ) => {
    setDraftQuestions((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const handleUpdateOption = (qIdx: number, optIdx: 0 | 1 | 2, val: string) => {
    setDraftQuestions((prev) =>
      prev.map((item, i) => {
        if (i !== qIdx) return item;
        const nextOpts = [...item.options] as [string, string, string];
        nextOpts[optIdx] = val;
        return { ...item, options: nextOpts };
      })
    );
  };

  const handleAddQuestion = () => {
    setDraftQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}`,
        tag: 'Toán & Đếm số',
        q: '',
        options: ['A. ', 'B. ', 'C. '],
        answer: 0,
      },
    ]);
  };

  const handleDeleteQuestion = (idx: number) => {
    setDraftQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleResetDefaults = () => {
    setStudentsText(DEFAULT_STUDENT_NAMES.join('\n'));
    setDraftQuestions(
      DEFAULT_QUESTIONS.map((q) => ({
        ...q,
        options: [...q.options] as [string, string, string],
      }))
    );
    setErrorMsg(null);
  };

  const handleSave = () => {
    const cleanedNames = studentsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (cleanedNames.length === 0) {
      setActiveTab('students');
      setErrorMsg('Cần ít nhất 1 tên học sinh trong danh sách lớp.');
      return;
    }

    const validQuestions = draftQuestions
      .map((q) => ({
        ...q,
        tag: q.tag.trim() || 'Trắc nghiệm lớp 1',
        q: q.q.trim(),
        options: [
          q.options[0].trim(),
          q.options[1].trim(),
          q.options[2].trim(),
        ] as [string, string, string],
      }))
      .filter((q) => q.q.length > 0 && q.options.every((o) => o.length > 0));

    if (validQuestions.length === 0) {
      setActiveTab('questions');
      setErrorMsg('Cần ít nhất 1 câu hỏi đầy đủ nội dung và 3 đáp án.');
      return;
    }

    onSave(cleanedNames, validQuestions);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-[500] flex items-center justify-center bg-[#1F150D]/62 backdrop-blur-[2px] p-4"
    >
      <div className="animate-modal-pop w-full max-w-3xl rounded-[22px] bg-[#FFFDF7] border-[4px] border-[#8C5A2B] shadow-[0_24px_60px_rgba(24,14,6,0.4)] overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#FAF4E8] border-b border-[#E7D5B8]">
          <div>
            <h2 id="settings-title" className="font-display text-xl font-extrabold text-[#2B1D12]">
              Cài đặt danh sách lớp & bộ câu hỏi
            </h2>
            <p className="text-xs text-[#786552]">
              Thay đổi được lưu trên máy và áp dụng cho lượt chơi mới
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt"
            className="p-2 rounded-lg text-[#5C3A21] hover:bg-[#EFE5D1] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Segmented Tabs */}
        <div className="px-6 pt-4 pb-3 border-b border-[#EFE5D1] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#EFE5D1] rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'students'
                  ? 'bg-[#FFFDF7] text-[#991B1B] shadow-xs'
                  : 'text-[#5C3A21] hover:text-[#2B1D12]'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>Học sinh ({parsedStudentCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('questions')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'questions'
                  ? 'bg-[#FFFDF7] text-[#991B1B] shadow-xs'
                  : 'text-[#5C3A21] hover:text-[#2B1D12]'
              }`}
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Câu hỏi ({draftQuestions.length})</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#786552] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Khôi phục mặc định</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
          {errorMsg && (
            <div className="mb-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-sm font-semibold text-[#991B1B]">
              {errorMsg}
            </div>
          )}

          {activeTab === 'students' ? (
            <div>
              <label
                htmlFor="students-textarea"
                className="block text-sm font-bold text-[#2B1D12] mb-1.5"
              >
                Nhập tên từng học sinh (mỗi dòng một bạn)
              </label>
              <textarea
                id="students-textarea"
                rows={13}
                value={studentsText}
                onChange={(e) => {
                  setStudentsText(e.target.value);
                  setErrorMsg(null);
                }}
                className="w-full rounded-xl border border-[#D9C6A5] bg-white px-4 py-3 text-sm leading-relaxed text-[#2B1D12] focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
                placeholder="Nguyễn Minh Anh&#10;Trần Gia Bảo&#10;..."
              />
            </div>
          ) : (
            <div className="space-y-4">
              {draftQuestions.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E7D5B8] bg-white p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-xs font-extrabold text-[#991B1B] tabular-nums shrink-0">
                        Câu {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={item.tag}
                        onChange={(e) => handleUpdateQuestion(idx, { tag: e.target.value })}
                        placeholder="Chủ đề (vd: Toán & Đếm số)"
                        className="w-full max-w-xs rounded-lg border border-[#E2D6C0] px-2.5 py-1 text-xs font-semibold text-[#5C3A21] focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuestion(idx)}
                      aria-label={`Xóa câu ${idx + 1}`}
                      className="p-1.5 rounded-lg text-[#786552] hover:text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={item.q}
                    onChange={(e) => handleUpdateQuestion(idx, { q: e.target.value })}
                    placeholder="Nội dung câu hỏi..."
                    className="w-full rounded-lg border border-[#D9C6A5] px-3 py-2 text-sm font-semibold text-[#2B1D12] focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {([0, 1, 2] as const).map((optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${item.id}`}
                          checked={item.answer === optIdx}
                          onChange={() => handleUpdateQuestion(idx, { answer: optIdx })}
                          aria-label={`Chọn đáp án ${optIdx + 1} là đáp án đúng`}
                          className="accent-[#15803D] w-4 h-4 shrink-0 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={item.options[optIdx]}
                          onChange={(e) => handleUpdateOption(idx, optIdx, e.target.value)}
                          placeholder={`Đáp án ${optIdx + 1}`}
                          className={`w-full rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#B91C1C] ${
                            item.answer === optIdx
                              ? 'border-[#86EFAC] bg-[#F0FDF4] text-[#14532D]'
                              : 'border-[#E2D6C0] bg-white text-[#2B1D12]'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddQuestion}
                className="w-full py-2.5 rounded-xl border-2 border-dashed border-[#C79A55] text-sm font-bold text-[#78350F] hover:bg-[#FEF3C7]/60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Thêm câu hỏi mới</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FAF4E8] border-t border-[#E7D5B8] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-bold text-[#5C3A21] hover:bg-[#EFE5D1] transition-colors whitespace-nowrap cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Lưu & áp dụng</span>
          </button>
        </div>
      </div>
    </div>
  );
}
