import { Play, Settings } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

export const GAME_LOGO_PATH =
  '/assets/aistudio/ce358dff-0d42-4eb9-b7ad-0f2a69c6f281_190b2806.png';

interface TitleScreenProps {
  onStart: () => void;
  onOpenSettings: () => void;
}

export function TitleScreen({
  onStart,
  onOpenSettings,
}: TitleScreenProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Màn hình chào mừng Bịt Mắt Bắt Dê"
      className="fixed inset-0 z-[450] flex items-center justify-center bg-[#1F150D]/52 backdrop-blur-[3px] p-4"
    >
      <div className="animate-modal-pop flex flex-col items-center text-center max-w-lg w-full">
        {/* Transparent Game Logo floating cleanly with warm drop-shadow */}
        <img
          src={GAME_LOGO_PATH}
          alt="Logo trò chơi dân gian Bịt Mắt Bắt Dê"
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-64 h-64 sm:w-80 sm:h-80 md:w-[340px] md:h-[340px] object-contain select-none drop-shadow-[0_14px_24px_rgba(24,14,6,0.45)]"
        />

        {/* Primary & Secondary Actions */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onStart}
            className="inline-flex items-center gap-2.5 px-9 py-3.5 rounded-2xl bg-[#FACC15] hover:bg-[#F59E0B] text-[#2B1D12] border-[3px] border-[#991B1B] font-display text-xl sm:text-2xl font-extrabold shadow-[0_6px_0_#991B1B] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_2px_0_#991B1B] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#FFFDF7]"
          >
            <Play className="w-6 h-6 fill-current shrink-0" aria-hidden="true" />
            <span>Vào chơi ngay!</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#FFFDF7] hover:bg-[#FEF3C7] text-[#5C3A21] border-[2px] border-[#8C5A2B] font-bold text-base shadow-[0_4px_0_#8C5A2B] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#FACC15]"
          >
            <Settings className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Cài đặt lớp</span>
          </button>

          <PWAInstallButton variant="title" />
        </div>
      </div>
    </div>
  );
}
