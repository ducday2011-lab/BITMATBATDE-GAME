import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Share, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'title';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Hide completely when already running as an installed standalone app
  if (isInstalled) {
    return null;
  }

  if (!isInstallable && !isIOS) {
    return null;
  }

  const handleClick = () => {
    if (isInstallable) {
      void install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    }
  };

  const buttonClass =
    variant === 'title'
      ? 'inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white border-[2px] border-[#14532D] font-bold text-base shadow-[0_4px_0_#14532D] active:translate-y-0.5 transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#FACC15]'
      : 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FACC15] hover:bg-[#F59E0B] text-[#2B1D12] text-xs sm:text-sm font-bold shadow-[0_6px_18px_rgba(20,12,4,0.25)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFDF7]';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClass}>
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>
          {variant === 'title' ? 'Cài về máy (Chơi offline)' : 'Cài về máy'}
        </span>
      </button>

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-[600] flex items-center justify-center bg-[#1F150D]/65 p-4"
        >
          <div className="animate-modal-pop w-full max-w-sm rounded-2xl bg-[#FFFDF7] border-[4px] border-[#8C5A2B] p-6 text-left shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h3
                id="ios-install-title"
                className="font-display text-lg font-extrabold text-[#2B1D12]"
              >
                Cài lên iPad / iPhone
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Đóng hướng dẫn"
                className="p-1.5 rounded-lg text-[#5C3A21] hover:bg-[#EFE5D1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ol className="mt-3 space-y-2 text-sm text-[#5C3A21] list-decimal list-inside">
              <li>
                Bấm nút <strong className="inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline" /> Chia sẻ</strong> trên thanh công cụ Safari.
              </li>
              <li>
                Cuộn xuống và chọn <strong>Thêm vào MH chính</strong> (Add to Home Screen).
              </li>
              <li>
                Mở biểu tượng <strong>Bắt Dê</strong> trên màn hình chính để chơi không cần mạng trên lớp.
              </li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] py-2.5 text-sm font-bold text-white transition-colors cursor-pointer"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineNotice() {
  const isOnline = useOnlineStatus();
  const [justCached, setJustCached] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const onReady = () => {
      setJustCached(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setJustCached(false), 6000);
    };
    window.addEventListener('pwa-offline-ready', onReady);
    return () => {
      window.removeEventListener('pwa-offline-ready', onReady);
      window.clearTimeout(timer);
    };
  }, []);

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-4 z-[420] inline-flex items-center gap-2 rounded-xl bg-[#2B1D12]/88 backdrop-blur-md border border-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#FEF3C7] shadow-lg"
      >
        <WifiOff className="w-4 h-4 text-[#FACC15] shrink-0" aria-hidden="true" />
        <span>Chế độ ngoại tuyến — Đang dùng dữ liệu đã lưu trên máy</span>
      </div>
    );
  }

  if (justCached) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-4 z-[420] inline-flex items-center gap-2 rounded-xl bg-[#14532D]/92 backdrop-blur-md border border-[#4ADE80] px-3.5 py-2 text-xs font-semibold text-[#ECFDF5] shadow-lg"
      >
        <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
        <span>Đã lưu xong dữ liệu — Bây giờ có thể tắt mạng để chơi offline!</span>
      </div>
    );
  }

  return null;
}
