import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { GamePhase, GoatEntity } from '../types/game';
import {
  CatcherSprite,
  CatcherVisualState,
  GoatSprite,
  GoatVisualState,
} from './FolkSprites';
import { soundEngine } from '../utils/sound';

const MEADOW_BG_PATH = '/assets/images/meadow_field_bg_1798379476923.jpg';

// Open grassy clearing bounds aligned to the generated meadow artwork
export const FIELD_BOUNDS = {
  minX: 8,
  maxX: 92,
  minY: 28,
  maxY: 85,
};

interface MeadowArenaProps {
  goats: GoatEntity[];
  goatsRef: React.MutableRefObject<GoatEntity[]>;
  phase: GamePhase;
  catcherPos: { x: number; y: number };
  catcherFacingLeft: boolean;
  caughtGoatId: number | null;
  catcherStepMs: number;
  goatSearchBoost: number;
}

export function MeadowArena({
  goats,
  goatsRef,
  phase,
  catcherPos,
  catcherFacingLeft,
  caughtGoatId,
  catcherStepMs,
  goatSearchBoost,
}: MeadowArenaProps) {
  const [imgError, setImgError] = useState(false);
  const [bleatGoatId, setBleatGoatId] = useState<number | null>(null);
  const bleatTimeoutRef = useRef<number | null>(null);
  const goatDomRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const spriteDomRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const phaseRef = useRef<GamePhase>(phase);
  const goatSearchBoostRef = useRef<number>(goatSearchBoost);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    goatSearchBoostRef.current = goatSearchBoost;
  }, [goatSearchBoost]);

  // 60fps smooth wandering physics directly updating DOM position and facing direction
  useEffect(() => {
    let rafId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.2);
      lastTime = now;

      const currentPhase = phaseRef.current;
      const list = goatsRef.current;

      if (
        currentPhase === 'TITLE' ||
        currentPhase === 'IDLE' ||
        currentPhase === 'SEARCHING'
      ) {
        const speedBoost =
          currentPhase === 'SEARCHING' ? goatSearchBoostRef.current : 1;

        for (let i = 0; i < list.length; i++) {
          const g = list[i];
          if (g.safe) continue;

          g.x += g.vx * speedBoost * dt;
          g.y += g.vy * speedBoost * dt;

          if (g.x < FIELD_BOUNDS.minX) {
            g.x = FIELD_BOUNDS.minX;
            g.vx = Math.abs(g.vx);
          } else if (g.x > FIELD_BOUNDS.maxX) {
            g.x = FIELD_BOUNDS.maxX;
            g.vx = -Math.abs(g.vx);
          }

          if (g.y < FIELD_BOUNDS.minY) {
            g.y = FIELD_BOUNDS.minY;
            g.vy = Math.abs(g.vy);
          } else if (g.y > FIELD_BOUNDS.maxY) {
            g.y = FIELD_BOUNDS.maxY;
            g.vy = -Math.abs(g.vy);
          }

          if (Math.random() < 0.016 * dt) {
            g.vx = (Math.random() - 0.5) * 0.28;
            g.vy = (Math.random() - 0.5) * 0.22;
          }

          g.facingLeft = g.vx < -0.01;

          const el = goatDomRefs.current.get(g.id);
          if (el) {
            el.style.left = `${g.x}%`;
            el.style.top = `${g.y}%`;
            el.style.zIndex = String(Math.round(g.y));
          }

          const spriteEl = spriteDomRefs.current.get(g.id);
          if (spriteEl) {
            // In SEARCHING, goat uses de-con-chay-tron (natively facing right)
            // In IDLE, goat uses de-con-dung-yen (natively facing left)
            const flip =
              currentPhase === 'SEARCHING' ? g.facingLeft : !g.facingLeft;
            spriteEl.style.transform = flip ? 'scaleX(-1)' : 'scaleX(1)';
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [goatsRef]);

  useEffect(() => {
    return () => {
      if (bleatTimeoutRef.current !== null) {
        window.clearTimeout(bleatTimeoutRef.current);
      }
    };
  }, []);

  const handleGoatClick = (goat: GoatEntity) => {
    if (phase !== 'IDLE' || goat.safe) return;
    soundEngine.playGoatBleat();
    setBleatGoatId(goat.id);
    if (bleatTimeoutRef.current !== null) {
      window.clearTimeout(bleatTimeoutRef.current);
    }
    bleatTimeoutRef.current = window.setTimeout(() => {
      setBleatGoatId(null);
    }, 1350);
  };

  const catcherVisualState: CatcherVisualState =
    phase === 'SEARCHING'
      ? 'running'
      : phase === 'LOCKED' || phase === 'QUESTION' || phase === 'VICTORY'
        ? 'celebrating'
        : 'idle';

  return (
    <div className="relative flex-1 min-h-0 w-full p-2.5 sm:p-3.5 bg-[#E7DEC8]">
      {/* Bamboo Frame */}
      <div className="relative w-full h-full rounded-[20px] border-[8px] border-[#8C5A2B] shadow-[inset_0_0_0_3px_#5E3A19,0_8px_24px_rgba(43,29,18,0.18)] overflow-hidden bg-gradient-to-b from-[#A8DE70] via-[#75BD4B] to-[#529636]">
        {/* Generated Storybook Meadow Artwork */}
        {!imgError && (
          <img
            src={MEADOW_BG_PATH}
            alt="Cánh đồng cỏ làng quê Việt Nam"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
          />
        )}

        {/* Subtle sunlit center vignette so student nameplates stay super readable */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_58%,rgba(255,253,240,0.14)_0%,rgba(24,52,18,0.08)_75%,rgba(24,52,18,0.22)_100%)]"
        />

        {/* Searching Spotlight Ring around Catcher */}
        {(phase === 'SEARCHING' || phase === 'LOCKED') && (
          <div
            aria-hidden="true"
            className="absolute pointer-events-none rounded-full border-4 border-[#FDE047]/85 bg-[#FEF08A]/20 transition-[left,top,transform] ease-out"
            style={{
              left: `${catcherPos.x}%`,
              top: `${catcherPos.y}%`,
              width: phase === 'LOCKED' ? '164px' : '132px',
              height: phase === 'LOCKED' ? '164px' : '132px',
              transform: 'translate(-50%, -50%)',
              transitionDuration: `${catcherStepMs}ms`,
              zIndex: 45,
            }}
          />
        )}

        {/* Student Goats */}
        {goats.map((goat) => {
          const isCaught = caughtGoatId === goat.id;
          const isBleating = bleatGoatId === goat.id;

          let goatVisualState: GoatVisualState = 'idle';
          if (isCaught) {
            goatVisualState = 'caught';
          } else if (goat.safe) {
            goatVisualState = 'happy';
          } else if (phase === 'SEARCHING') {
            goatVisualState = 'running';
          }

          return (
            <button
              key={goat.id}
              type="button"
              ref={(node) => {
                if (node) goatDomRefs.current.set(goat.id, node);
                else goatDomRefs.current.delete(goat.id);
              }}
              onClick={() => handleGoatClick(goat)}
              disabled={goat.safe || phase !== 'IDLE'}
              aria-label={`Chú dê ${goat.name}${goat.safe ? ' - Đã an toàn' : ''}`}
              className={`group absolute flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl transition-[opacity,filter,transform] duration-300 ${
                isCaught
                  ? 'scale-[1.35] cursor-default'
                  : goat.safe
                    ? 'opacity-85 cursor-default'
                    : 'cursor-pointer hover:scale-110'
              }`}
              style={{
                left: `${goat.x}%`,
                top: `${goat.y}%`,
                transform: 'translate(-50%, -50%)',
                zIndex: isCaught ? 95 : Math.round(goat.y),
              }}
            >
              {/* Playful speech bubble when clicked */}
              {isBleating && !isCaught && (
                <span className="animate-speech-pop absolute -top-6 left-1/2 whitespace-nowrap rounded-lg bg-[#FFFDF7] px-2 py-0.5 text-xs font-bold text-[#7C2D12] border border-[#B45309] shadow-sm pointer-events-none">
                  Be be!
                </span>
              )}

              {/* Caught Banner above goat */}
              {isCaught && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#DC2626] px-2.5 py-0.5 text-xs font-bold text-white border-2 border-[#FDE047] shadow-md pointer-events-none">
                  Bắt được rồi!
                </span>
              )}

              <div
                className={!goat.safe && !isCaught ? 'animate-goat-trot' : ''}
                style={{ animationDelay: `${goat.trotDelay}s` }}
              >
                <div
                  ref={(node) => {
                    if (node) spriteDomRefs.current.set(goat.id, node);
                    else spriteDomRefs.current.delete(goat.id);
                  }}
                  style={isCaught || goat.safe ? { transform: 'scaleX(1)' } : undefined}
                >
                  <GoatSprite state={goatVisualState} size="field" />
                </div>
              </div>

              {/* Crisp Student Nameplate */}
              <span
                className={`-mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] sm:text-xs font-bold leading-tight whitespace-nowrap shadow-[0_2px_4px_rgba(32,20,8,0.28)] border transition-colors ${
                  isCaught
                    ? 'bg-[#FEF08A] text-[#991B1B] border-[#DC2626] ring-2 ring-[#FDE047]'
                    : goat.safe
                      ? 'bg-[#ECFDF5]/95 text-[#166534] border-[#16A34A]'
                      : 'bg-[#FFFDF7]/95 text-[#2B1D12] border-[#8C5A2B]'
                }`}
              >
                {goat.safe && <Check className="w-3 h-3 shrink-0 stroke-[3]" />}
                <span>{goat.name}</span>
              </span>
            </button>
          );
        })}

        {/* Ông Bắt Dê (Blindfolded Catcher) */}
        <div
          className="absolute pointer-events-none flex flex-col items-center transition-[left,top] ease-linear"
          style={{
            left: `${catcherPos.x}%`,
            top: `${catcherPos.y}%`,
            transform: 'translate(-50%, -50%)',
            transitionDuration: `${catcherStepMs}ms`,
            zIndex: phase === 'LOCKED' ? 98 : 90,
          }}
        >
          <CatcherSprite
            state={catcherVisualState}
            facingLeft={catcherFacingLeft}
          />
          <span className="-mt-1 px-2.5 py-0.5 rounded-md bg-[#B91C1C] text-[#FFFDF7] text-xs font-extrabold tracking-tight border-2 border-[#FEF08A] shadow-md whitespace-nowrap">
            Ông Bắt Dê
          </span>
        </div>

        {/* Subtle bottom-left meadow hint during idle */}
        {phase === 'IDLE' && (
          <div className="hidden sm:block absolute bottom-3 left-3 z-40 pointer-events-none rounded-lg bg-[#2B1D12]/72 backdrop-blur-xs px-3 py-1.5 text-xs font-medium text-[#FFFBEB]">
            Mẹo: Nhấn <kbd className="font-mono font-bold text-[#FDE047]">Space</kbd> để bắt dê nhanh · Chạm vào chú dê để nghe tiếng kêu
          </div>
        )}
      </div>
    </div>
  );
}
