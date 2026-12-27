import { useState } from 'react';

export const CHARACTER_ASSETS = {
  catcher: {
    idle: '/assets/aistudio/ong-lao-dung-yen_c5c29367.png',
    running: '/assets/aistudio/ong-lao-dang-chay_eb5801cf.png',
    celebrating: '/assets/aistudio/ong-lao-bat-trung-an-mung_7e7bff20.png',
  },
  goat: {
    idle: '/assets/aistudio/de-con-dung-yen_4c090a50.png',
    running: '/assets/aistudio/de-con-chay-tron_8c437bc0.png',
    caught: '/assets/aistudio/de-con-bi-bat-khoc_ee368a30.png',
    happy: '/assets/aistudio/de-con-vui-mung-nhay-len_45f6e05b.png',
  },
} as const;

export type GoatVisualState = 'idle' | 'running' | 'caught' | 'happy';
export type CatcherVisualState = 'idle' | 'running' | 'celebrating';

export function preloadCharacterSprites(): void {
  if (typeof window === 'undefined') return;
  const urls = [
    ...Object.values(CHARACTER_ASSETS.catcher),
    ...Object.values(CHARACTER_ASSETS.goat),
  ];
  urls.forEach((src) => {
    const img = new Image();
    img.src = src;
  });
}

interface GoatSpriteProps {
  state?: GoatVisualState;
  size?: 'field' | 'modal';
  facingLeft?: boolean;
}

export function GoatSprite({
  state = 'idle',
  size = 'field',
  facingLeft = false,
}: GoatSpriteProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = CHARACTER_ASSETS.goat[state];
  const hasError = failedSrc === src;

  // de-con-dung-yen natively looks slightly left; de-con-chay-tron natively runs right
  const shouldFlip =
    state === 'running'
      ? facingLeft
      : state === 'idle'
        ? !facingLeft
        : false;

  const sizeClass =
    size === 'modal'
      ? state === 'running'
        ? 'w-20 h-16'
        : 'w-16 h-20'
      : state === 'running'
        ? 'w-16 h-12 sm:w-[70px] sm:h-[52px]'
        : 'w-12 h-14 sm:w-[54px] sm:h-[64px]';

  if (hasError) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#FFFDF7] border-2 border-[#8C5A2B] flex items-center justify-center text-xs font-bold text-[#5C3A21]`}
        aria-hidden="true"
      >
        Dê
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`${sizeClass} object-contain select-none pointer-events-none drop-shadow-[0_4px_3px_rgba(32,20,8,0.28)]`}
      style={{
        transform: shouldFlip ? 'scaleX(-1)' : undefined,
      }}
    />
  );
}

interface CatcherSpriteProps {
  state?: CatcherVisualState;
  facingLeft?: boolean;
}

export function CatcherSprite({
  state = 'idle',
  facingLeft = false,
}: CatcherSpriteProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = CHARACTER_ASSETS.catcher[state];
  const hasError = failedSrc === src;

  // ong-lao-dang-chay runs right by default; flip horizontally when chasing left
  const shouldFlip = state === 'running' && facingLeft;

  const sizeClass =
    state === 'running'
      ? 'w-28 h-24 sm:w-32 sm:h-24'
      : 'w-24 h-28 sm:w-28 sm:h-32';

  if (hasError) {
    return (
      <div
        className="w-20 h-20 rounded-full bg-[#FEF3C7] border-2 border-[#B91C1C] flex items-center justify-center text-xs font-bold text-[#991B1B]"
        aria-hidden="true"
      >
        Ông lão
      </div>
    );
  }

  return (
    <img
      src={src}
      alt="Ông lão bịt mắt bắt dê"
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={`${sizeClass} object-contain select-none pointer-events-none drop-shadow-[0_6px_6px_rgba(32,20,8,0.34)] ${
        state === 'running' ? 'animate-catcher-search' : ''
      }`}
      style={{
        transform: shouldFlip ? 'scaleX(-1)' : undefined,
      }}
    />
  );
}
