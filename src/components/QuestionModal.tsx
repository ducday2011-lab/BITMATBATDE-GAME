import { useEffect } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { QuizQuestion } from '../types/game';
import { GoatSprite } from './FolkSprites';

interface QuestionModalProps {
  studentName: string;
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedIndex: number | null;
  challengeText: string | null;
  onSelectAnswer: (index: number) => void;
  onContinue: () => void;
}

export function QuestionModal({
  studentName,
  question,
  questionNumber,
  totalQuestions,
  selectedIndex,
  challengeText,
  onSelectAnswer,
  onContinue,
}: QuestionModalProps) {
  const isAnswered = selectedIndex !== null;
  const isCorrect = selectedIndex === question.answer;

  // Keyboard shortcuts: 1/2/3 or A/B/C to answer, Enter/Space to continue
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isAnswered) {
        const key = e.key.toLowerCase();
        if (key === '1' || key === 'a') {
          e.preventDefault();
          onSelectAnswer(0);
        } else if (key === '2' || key === 'b') {
          e.preventDefault();
          onSelectAnswer(1);
        } else if (key === '3' || key === 'c') {
          e.preventDefault();
          onSelectAnswer(2);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onContinue();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnswered, onSelectAnswer, onContinue]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-question-title"
      className="fixed inset-0 z-[500] flex items-center justify-center bg-[#1F150D]/62 backdrop-blur-[2px] p-4"
    >
      <div className="animate-modal-pop w-full max-w-2xl rounded-[24px] bg-[#FFFDF7] border-[5px] border-[#B91C1C] shadow-[0_24px_60px_rgba(24,14,6,0.42)] overflow-hidden">
        {/* Top Student Callout Band */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#FEF3C7] border-b border-[#E7D5B8]">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="shrink-0 -my-2">
              <GoatSprite
                state={isAnswered && isCorrect ? 'happy' : 'caught'}
                size="modal"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#92400E]">
                {isAnswered && isCorrect
                  ? 'Chú dê đã thoát nạn và vui mừng nhảy lên!'
                  : 'Ông Bắt Dê đã bắt được bạn'}
              </p>
              <p className="font-display text-xl sm:text-2xl font-extrabold text-[#991B1B] truncate">
                {studentName}
              </p>
            </div>
          </div>

          <div className="text-right shrink-0 text-xs sm:text-sm font-semibold text-[#78350F] tabular-nums">
            <span>{question.tag}</span>
            <span className="mx-1.5 text-[#B45309]" aria-hidden="true">·</span>
            <span>
              Câu {questionNumber}/{totalQuestions}
            </span>
          </div>
        </div>

        {/* Question & Options Body */}
        <div className="p-6 sm:p-8">
          <h2
            id="quiz-question-title"
            className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#2B1D12] leading-snug text-center mb-7 [text-wrap:balance]"
          >
            {question.q}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {question.options.map((opt, idx) => {
              const isThisSelected = selectedIndex === idx;
              const isThisCorrect = idx === question.answer;

              let btnStyle =
                'bg-white border-[#D9B882] text-[#2B1D12] shadow-[0_4px_0_#C79A55] hover:border-[#B91C1C] hover:-translate-y-0.5 active:translate-y-0.5';

              if (isAnswered) {
                if (isThisCorrect) {
                  btnStyle =
                    'bg-[#15803D] border-[#166534] text-white shadow-[0_4px_0_#14532D]';
                } else if (isThisSelected) {
                  btnStyle =
                    'bg-[#DC2626] border-[#991B1B] text-white shadow-[0_4px_0_#7F1D1D]';
                } else {
                  btnStyle =
                    'bg-[#F5F0E6] border-[#E2D6C0] text-[#786552] opacity-65 shadow-none';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => onSelectAnswer(idx)}
                  className={`relative flex items-center justify-center gap-2 min-h-[68px] px-4 py-3.5 rounded-2xl border-[3px] text-lg font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#F59E0B] cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  {isAnswered && isThisCorrect && (
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                  {isAnswered && isThisSelected && !isThisCorrect && (
                    <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  )}
                  <span className="leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Feedback Area */}
          {isAnswered && (
            <div
              className={`mt-6 rounded-2xl px-5 py-4 border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                isCorrect
                  ? 'bg-[#ECFDF5] border-[#86EFAC] text-[#14532D]'
                  : 'bg-[#FEF2F2] border-[#FECACA] text-[#7F1D1D]'
              }`}
            >
              <div className="flex items-start gap-3 text-left">
                {isCorrect ? (
                  <Sparkles className="w-6 h-6 shrink-0 text-[#15803D] mt-0.5" aria-hidden="true" />
                ) : (
                  <XCircle className="w-6 h-6 shrink-0 text-[#DC2626] mt-0.5" aria-hidden="true" />
                )}
                <div>
                  <p className="font-bold text-base sm:text-lg leading-snug">
                    {isCorrect
                      ? `Chính xác! ${studentName} được thả an toàn (+10 điểm cho lớp).`
                      : `Chưa đúng rồi! Đáp án đúng là ${question.options[question.answer]}.`}
                  </p>
                  {!isCorrect && challengeText && (
                    <p className="mt-1 text-sm sm:text-base font-semibold text-[#991B1B]">
                      Thử thách vui cho {studentName}: {challengeText}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onContinue}
                className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-base shadow-[0_4px_0_#14532D] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#F59E0B]"
              >
                <span>{questionNumber >= totalQuestions ? 'Xem tổng kết' : 'Tiếp tục chơi'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}

          {!isAnswered && (
            <p className="mt-5 text-center text-xs text-[#786552]">
              Chọn đáp án hoặc bấm phím <kbd className="font-mono font-semibold text-[#5C3A21]">A</kbd>,{' '}
              <kbd className="font-mono font-semibold text-[#5C3A21]">B</kbd>,{' '}
              <kbd className="font-mono font-semibold text-[#5C3A21]">C</kbd> trên bàn phím
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
