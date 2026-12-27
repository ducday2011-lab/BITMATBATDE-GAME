import { useState } from 'react';
import { CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { RoundRecord } from '../types/game';

const VICTORY_BANNER_PATH = '/src/assets/images/victory_festival_banner_1798379477449.jpg';

interface VictoryModalProps {
  score: number;
  totalQuestions: number;
  records: RoundRecord[];
  onPlayAgain: () => void;
}

export function VictoryModal({
  score,
  totalQuestions,
  records,
  onPlayAgain,
}: VictoryModalProps) {
  const [imgError, setImgError] = useState(false);
  const maxScore = totalQuestions * 10;
  const correctCount = records.filter((r) => r.correct).length;
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
      className="fixed inset-0 z-[500] flex items-center justify-center bg-[#1F150D]/68 backdrop-blur-[2px] p-4"
    >
      <div className="animate-modal-pop w-full max-w-2xl rounded-[24px] bg-[#FFFDF7] border-[5px] border-[#B91C1C] shadow-[0_24px_64px_rgba(24,14,6,0.45)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Festival Hero Illustration */}
        <div className="relative h-44 sm:h-52 w-full bg-gradient-to-br from-[#B91C1C] via-[#D97706] to-[#F59E0B] shrink-0 overflow-hidden">
          {!imgError && (
            <img
              src={VICTORY_BANNER_PATH}
              alt="Lễ hội làng quê chúc mừng cả lớp hoàn thành trò chơi"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-center"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2B1D12]/85 via-[#2B1D12]/35 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4 text-white">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#FDE68A]">
                Hoàn thành {totalQuestions} câu hỏi trắc nghiệm
              </p>
              <h2
                id="victory-title"
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
              >
                Chúc mừng cả lớp!
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0 bg-[#FFFDF7]/95 text-[#991B1B] px-4 py-2 rounded-xl border-2 border-[#FACC15] shadow-md">
              <Trophy className="w-5 h-5 text-[#D97706]" aria-hidden="true" />
              <span className="font-display text-2xl font-extrabold tabular-nums">
                {score}/{maxScore}
              </span>
            </div>
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-3 divide-x divide-[#E7D5B8] border-b border-[#E7D5B8] bg-[#FAF4E8]">
          <div className="px-4 py-3.5 text-center">
            <p className="text-xs font-medium text-[#786552]">Tổng điểm lớp</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#B91C1C] tabular-nums">
              {score} điểm
            </p>
          </div>
          <div className="px-4 py-3.5 text-center">
            <p className="text-xs font-medium text-[#786552]">Bạn được thả an toàn</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#15803D] tabular-nums">
              {correctCount}/{totalQuestions}
            </p>
          </div>
          <div className="px-4 py-3.5 text-center">
            <p className="text-xs font-medium text-[#786552]">Tỉ lệ trả lời đúng</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#B45309] tabular-nums">
              {accuracy}%
            </p>
          </div>
        </div>

        {/* Round-by-round Honor Roll */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
          <h3 className="text-sm font-bold text-[#5C3A21] mb-2.5">
            Bảng tổng kết các lượt bắt dê
          </h3>
          <ul className="divide-y divide-[#EFE5D1]">
            {records.map((rec, idx) => (
              <li
                key={idx}
                className="py-2.5 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-xs font-bold text-[#927B63] tabular-nums w-5 shrink-0">
                    {idx + 1}.
                  </span>
                  <span className="font-bold text-[#2B1D12] whitespace-nowrap shrink-0">
                    {rec.studentName}
                  </span>
                  <span className="text-[#927B63] hidden sm:inline" aria-hidden="true">·</span>
                  <span className="text-xs text-[#786552] truncate hidden sm:inline">
                    {rec.tag}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap shrink-0 ${
                    rec.correct ? 'text-[#15803D]' : 'text-[#DC2626]'
                  }`}
                >
                  {rec.correct ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>+10 điểm</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" aria-hidden="true" />
                      <span>Thử thách vui</span>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Footer */}
        <div className="px-6 py-4 bg-[#FAF4E8] border-t border-[#E7D5B8] flex justify-center">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#2B1D12] border-2 border-[#991B1B] font-display text-lg font-extrabold shadow-[0_4px_0_#991B1B] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#B91C1C]"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>Chơi lại lượt mới</span>
          </button>
        </div>
      </div>
    </div>
  );
}
