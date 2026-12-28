import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CATCHER_SPEED_PRESETS,
  FUN_CHALLENGES,
  loadCatcherSettings,
  loadQuestions,
  loadStudents,
  saveCatcherSettings,
  saveQuestions,
  saveStudents,
} from './data/defaultData';
import {
  CatcherSettings,
  GamePhase,
  GoatEntity,
  QuizQuestion,
  RoundRecord,
} from './types/game';
import { soundEngine } from './utils/sound';
import { ConfettiHandle, ConfettiOverlay } from './components/ConfettiOverlay';
import { FIELD_BOUNDS, MeadowArena } from './components/MeadowArena';
import { preloadCharacterSprites } from './components/FolkSprites';
import { QuestionModal } from './components/QuestionModal';
import { VictoryModal } from './components/VictoryModal';
import { ClassSettingsModal } from './components/ClassSettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { OfflineNotice, PWAInstallButton } from './components/PWAInstallButton';

function createInitialGoats(names: string[]): GoatEntity[] {
  const tones: Array<'cream' | 'ivory' | 'warm'> = ['cream', 'ivory', 'warm'];
  const count = names.length;
  // Distribute goats evenly across a jittered grid inside the grassy clearing so names don't clump on load
  const cols = Math.max(3, Math.ceil(Math.sqrt(count * 1.65)));
  const rows = Math.max(2, Math.ceil(count / cols));
  const spanX = FIELD_BOUNDS.maxX - FIELD_BOUNDS.minX;
  const spanY = FIELD_BOUNDS.maxY - FIELD_BOUNDS.minY;

  return names.map((name, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cellW = spanX / cols;
    const cellH = spanY / rows;
    const jitterX = (Math.random() - 0.5) * cellW * 0.55;
    const jitterY = (Math.random() - 0.5) * cellH * 0.55;
    const x = Math.min(
      FIELD_BOUNDS.maxX,
      Math.max(FIELD_BOUNDS.minX, FIELD_BOUNDS.minX + (col + 0.5) * cellW + jitterX)
    );
    const y = Math.min(
      FIELD_BOUNDS.maxY,
      Math.max(FIELD_BOUNDS.minY, FIELD_BOUNDS.minY + (row + 0.5) * cellH + jitterY)
    );
    const vx = (Math.random() - 0.5) * 0.26;
    const vy = (Math.random() - 0.5) * 0.2;

    return {
      id: idx,
      name,
      x,
      y,
      vx: Math.abs(vx) < 0.05 ? 0.12 : vx,
      vy: Math.abs(vy) < 0.04 ? 0.09 : vy,
      facingLeft: vx < 0,
      safe: false,
      coatTone: tones[idx % tones.length],
      trotDelay: Number(((idx * 0.17) % 0.7).toFixed(2)),
    };
  });
}

export default function App() {
  const [students, setStudents] = useState<string[]>(() => loadStudents());
  const [allQuestions, setAllQuestions] = useState<QuizQuestion[]>(() => loadQuestions());
  const [catcherSettings, setCatcherSettings] = useState<CatcherSettings>(() =>
    loadCatcherSettings()
  );
  const [chaseCountdown, setChaseCountdown] = useState<number | null>(null);

  const [goats, setGoats] = useState<GoatEntity[]>(() => createInitialGoats(students));
  const goatsRef = useRef<GoatEntity[]>(goats);

  const [remainingQuestions, setRemainingQuestions] = useState<QuizQuestion[]>(() => [
    ...allQuestions,
  ]);
  const remainingQuestionsRef = useRef<QuizQuestion[]>(remainingQuestions);
  const [score, setScore] = useState(0);
  const [records, setRecords] = useState<RoundRecord[]>([]);
  const [phase, setPhase] = useState<GamePhase>('TITLE');

  const [catcherPos, setCatcherPos] = useState({ x: 50, y: 56 });
  const catcherPosRef = useRef({ x: 50, y: 56 });
  const [catcherFacingLeft, setCatcherFacingLeft] = useState(false);
  const [caughtGoatId, setCaughtGoatId] = useState<number | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<QuizQuestion | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [challengeText, setChallengeText] = useState<string | null>(null);

  const [soundOn, setSoundOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const confettiRef = useRef<ConfettiHandle | null>(null);
  const searchIntervalRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const lockTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    preloadCharacterSprites();
  }, []);

  const clearTimers = useCallback(() => {
    if (searchIntervalRef.current !== null) {
      window.clearInterval(searchIntervalRef.current);
      searchIntervalRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (lockTimeoutRef.current !== null) {
      window.clearTimeout(lockTimeoutRef.current);
      lockTimeoutRef.current = null;
    }
    setChaseCountdown(null);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const resetGameWithData = useCallback(
    (nextStudents: string[], nextQuestions: QuizQuestion[]) => {
      clearTimers();
      const freshGoats = createInitialGoats(nextStudents);
      const freshQuestions = [...nextQuestions];
      goatsRef.current = freshGoats;
      remainingQuestionsRef.current = freshQuestions;
      setGoats(freshGoats);
      setRemainingQuestions(freshQuestions);
      setScore(0);
      setRecords([]);
      setPhase('IDLE');
      catcherPosRef.current = { x: 50, y: 56 };
      setCatcherPos({ x: 50, y: 56 });
      setCatcherFacingLeft(false);
      setCaughtGoatId(null);
      setActiveQuestion(null);
      setSelectedAnswer(null);
      setChallengeText(null);
    },
    [clearTimers]
  );

  const handleResetGame = useCallback(() => {
    resetGameWithData(students, allQuestions);
  }, [resetGameWithData, students, allQuestions]);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    soundEngine.setEnabled(next);
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const startCatch = useCallback(() => {
    if (phase !== 'IDLE') return;
    if (remainingQuestionsRef.current.length === 0) {
      setPhase('VICTORY');
      return;
    }

    const available = goatsRef.current.filter((g) => !g.safe);
    if (available.length === 0) {
      setPhase('VICTORY');
      return;
    }

    const preset = CATCHER_SPEED_PRESETS[catcherSettings.runSpeed];
    const stepMs = preset.stepMs;
    const durationMs = Math.max(500, catcherSettings.catchDurationSec * 1000);
    const endTime = performance.now() + durationMs;

    setPhase('SEARCHING');
    setChaseCountdown(Math.ceil(durationMs / 1000));

    countdownIntervalRef.current = window.setInterval(() => {
      const remainingMs = endTime - performance.now();
      if (remainingMs <= 0) {
        setChaseCountdown(0);
      } else {
        setChaseCountdown(Math.ceil(remainingMs / 1000));
      }
    }, 100);

    let step = 0;

    const finishChase = () => {
      if (searchIntervalRef.current !== null) {
        window.clearInterval(searchIntervalRef.current);
        searchIntervalRef.current = null;
      }
      if (countdownIntervalRef.current !== null) {
        window.clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      setChaseCountdown(null);

      const currentAvailable = goatsRef.current.filter((g) => !g.safe);
      const target =
        currentAvailable[Math.floor(Math.random() * currentAvailable.length)];

      setCatcherFacingLeft(target.x < catcherPosRef.current.x);
      catcherPosRef.current = { x: target.x, y: target.y };
      setCatcherPos({ x: target.x, y: target.y });
      setCaughtGoatId(target.id);
      setPhase('LOCKED');
      soundEngine.playCatchLock();

      lockTimeoutRef.current = window.setTimeout(() => {
        const pool = remainingQuestionsRef.current;
        if (pool.length === 0) {
          setPhase('VICTORY');
          return;
        }
        const qIdx = Math.floor(Math.random() * pool.length);
        const picked = pool[qIdx];
        const nextRem = [...pool.slice(0, qIdx), ...pool.slice(qIdx + 1)];
        remainingQuestionsRef.current = nextRem;
        setRemainingQuestions(nextRem);
        setActiveQuestion(picked);
        setSelectedAnswer(null);
        setChallengeText(null);
        setPhase('QUESTION');
      }, 720);
    };

    const hop = () => {
      if (step > 0 && performance.now() >= endTime) {
        finishChase();
        return;
      }

      const rx = 18 + Math.random() * 64;
      const ry = 34 + Math.random() * 46;
      setCatcherFacingLeft(rx < catcherPosRef.current.x);
      catcherPosRef.current = { x: rx, y: ry };
      setCatcherPos({ x: rx, y: ry });
      soundEngine.playSearchStep(step);
      step += 1;
    };

    hop();
    searchIntervalRef.current = window.setInterval(hop, stepMs);
  }, [phase, catcherSettings]);

  // Spacebar quick-catch while idle and Enter/Space to enter game from title screen
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (settingsOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON') return;

      if (phase === 'TITLE' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        setPhase('IDLE');
        return;
      }

      if (e.code === 'Space' && phase === 'IDLE') {
        e.preventDefault();
        startCatch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, settingsOpen, startCatch]);

  const caughtGoat =
    caughtGoatId !== null
      ? goats.find((g) => g.id === caughtGoatId) ?? null
      : null;

  const handleSelectAnswer = useCallback(
    (optionIdx: number) => {
      if (selectedAnswer !== null || !activeQuestion || !caughtGoat) return;
      setSelectedAnswer(optionIdx);

      const isCorrect = optionIdx === activeQuestion.answer;

      setRecords((prev) => [
        ...prev,
        {
          studentName: caughtGoat.name,
          questionText: activeQuestion.q,
          tag: activeQuestion.tag,
          correct: isCorrect,
        },
      ]);

      if (isCorrect) {
        setScore((s) => s + 10);
        // Mark goat safe in both ref and state
        goatsRef.current = goatsRef.current.map((g) =>
          g.id === caughtGoat.id ? { ...g, safe: true } : g
        );
        setGoats([...goatsRef.current]);
        soundEngine.playCorrect();
        confettiRef.current?.launch(80);
      } else {
        const randomChallenge =
          FUN_CHALLENGES[Math.floor(Math.random() * FUN_CHALLENGES.length)];
        setChallengeText(randomChallenge);
        soundEngine.playWrong();
      }
    },
    [selectedAnswer, activeQuestion, caughtGoat]
  );

  const handleContinueAfterQuestion = useCallback(() => {
    setCaughtGoatId(null);
    setActiveQuestion(null);
    setSelectedAnswer(null);
    setChallengeText(null);

    const anyAvailableGoat = goatsRef.current.some((g) => !g.safe);
    if (remainingQuestions.length === 0 || !anyAvailableGoat) {
      setPhase('VICTORY');
      soundEngine.playVictoryFanfare();
      confettiRef.current?.launch(120);
    } else {
      setPhase('IDLE');
    }
  }, [remainingQuestions.length]);

  const handleSaveSettings = (
    nextStudents: string[],
    nextQuestions: QuizQuestion[],
    nextCatcher: CatcherSettings
  ) => {
    const studentsChanged =
      nextStudents.length !== students.length ||
      nextStudents.some((name, idx) => name !== students[idx]);
    const questionsChanged =
      JSON.stringify(nextQuestions) !== JSON.stringify(allQuestions);

    saveStudents(nextStudents);
    saveQuestions(nextQuestions);
    saveCatcherSettings(nextCatcher);

    setStudents(nextStudents);
    setAllQuestions(nextQuestions);
    setCatcherSettings(nextCatcher);
    setSettingsOpen(false);

    if (studentsChanged || questionsChanged) {
      resetGameWithData(nextStudents, nextQuestions);
    }
  };

  const catcherPreset = CATCHER_SPEED_PRESETS[catcherSettings.runSpeed];

  const totalQuestions = allQuestions.length;
  const safeCount = goats.filter((g) => g.safe).length;
  const currentQuestionNumber = totalQuestions - remainingQuestions.length;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#529636] text-[#2B1D12]">
      <ConfettiOverlay ref={confettiRef} />

      {/* Full-Screen Edge-to-Edge Interactive Meadow Arena */}
      <main className="w-full h-full">
        <MeadowArena
          goats={goats}
          goatsRef={goatsRef}
          phase={phase}
          catcherPos={catcherPos}
          catcherFacingLeft={catcherFacingLeft}
          caughtGoatId={caughtGoatId}
          catcherStepMs={catcherPreset.stepMs}
          goatSearchBoost={catcherPreset.goatBoost}
        />
      </main>

      {/* Floating Top-Left Compact Scoreboard & Title (hidden on Title Screen) */}
      {phase !== 'TITLE' && (
        <div className="fixed top-3 left-3 sm:top-4 sm:left-4 z-[220] flex flex-wrap items-center gap-2 sm:gap-3 px-3.5 py-2 rounded-2xl bg-[#2B1D12]/68 backdrop-blur-md text-[#FFFDF7] shadow-[0_6px_18px_rgba(20,12,4,0.28)]">
          <button
            type="button"
            onClick={() => {
              if (phase === 'IDLE') setPhase('TITLE');
            }}
            className="font-display text-sm sm:text-base font-extrabold tracking-tight text-[#FDE047] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047] rounded"
            title="Màn hình chào mừng"
          >
            Bịt Mắt Bắt Dê
          </button>
          <span className="text-white/35" aria-hidden="true">|</span>
          <div className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-semibold text-[#FEF3C7] tabular-nums whitespace-nowrap">
            <span>
              Điểm: <strong className="text-white font-extrabold">{score}</strong>
            </span>
            <span className="text-white/40" aria-hidden="true">·</span>
            <span>
              Còn <strong className="text-white font-extrabold">{remainingQuestions.length}/{totalQuestions}</strong>
            </span>
            <span className="hidden sm:inline text-white/40" aria-hidden="true">·</span>
            <span className="hidden sm:inline">
              An toàn: <strong className="text-[#86EFAC] font-extrabold">{safeCount}/{goats.length}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Floating Top-Right Utility Buttons */}
      {phase !== 'TITLE' && (
        <div className="fixed top-3 right-3 sm:top-4 sm:right-4 z-[220] flex items-center gap-2">
          <PWAInstallButton variant="header" />

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            disabled={phase === 'SEARCHING' || phase === 'LOCKED'}
            aria-label="Cài đặt lớp"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2B1D12]/68 hover:bg-[#2B1D12]/85 backdrop-blur-md text-[#FFFDF7] text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(20,12,4,0.25)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Cài đặt</span>
          </button>

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2B1D12]/68 hover:bg-[#2B1D12]/85 backdrop-blur-md text-[#FFFDF7] text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(20,12,4,0.25)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 shrink-0 text-[#FCA5A5]" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">{soundOn ? 'Âm thanh' : 'Đã tắt'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#2B1D12]/68 hover:bg-[#2B1D12]/85 backdrop-blur-md text-[#FFFDF7] text-xs sm:text-sm font-semibold shadow-[0_6px_18px_rgba(20,12,4,0.25)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047]"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">
              {isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
            </span>
          </button>
        </div>
      )}

      {/* Floating Bottom Action Controls (no outer bar) */}
      {phase !== 'TITLE' && (
        <div className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-[220] flex flex-col items-center gap-2 pointer-events-none">
          {/* Live Chase Countdown / Catch Callout */}
          {(phase === 'SEARCHING' || (phase === 'LOCKED' && caughtGoat)) && (
            <div className="px-4 py-1.5 rounded-xl bg-[#2B1D12]/78 backdrop-blur-md text-[#FEF08A] text-sm font-bold shadow-lg tabular-nums whitespace-nowrap">
              {phase === 'SEARCHING'
                ? chaseCountdown !== null && chaseCountdown > 0
                  ? `Ông Bắt Dê đang đuổi bắt... (${chaseCountdown}s)`
                  : 'Ông Bắt Dê đang sắp bắt được!'
                : `Đã bắt được bạn ${caughtGoat?.name}!`}
            </div>
          )}

          <div className="flex items-center gap-2.5 pointer-events-auto">
            <button
              type="button"
              onClick={startCatch}
              disabled={phase !== 'IDLE'}
              className="inline-flex items-center gap-2.5 px-8 sm:px-10 py-3 rounded-2xl bg-[#FACC15] hover:bg-[#F59E0B] text-[#2B1D12] border-[3px] border-[#7C2D12] font-display text-lg sm:text-xl font-extrabold shadow-[0_5px_0_#7C2D12,0_10px_24px_rgba(20,12,4,0.34)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_2px_0_#7C2D12] transition-all whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#FFFDF7]"
            >
              <Play className="w-5 h-5 fill-current shrink-0" aria-hidden="true" />
              <span>
                {phase === 'SEARCHING'
                  ? 'Đang bắt dê...'
                  : phase === 'LOCKED'
                    ? 'Bắt được rồi!'
                    : 'Bắt dê ngay!'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetGame}
              disabled={phase === 'SEARCHING' || phase === 'LOCKED'}
              aria-label="Chơi lại"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-[#FFFDF7]/92 hover:bg-[#FEF3C7] text-[#3B2416] border-2 border-[#7C2D12]/75 text-sm font-bold shadow-[0_4px_0_rgba(124,45,18,0.55),0_8px_18px_rgba(20,12,4,0.25)] active:translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Chơi lại</span>
            </button>
          </div>
        </div>
      )}

      {/* Welcoming Title Screen with Game Logo */}
      {phase === 'TITLE' && !settingsOpen && (
        <TitleScreen
          onStart={() => setPhase('IDLE')}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {/* Quiz Question Modal */}
      {phase === 'QUESTION' && activeQuestion && caughtGoat && (
        <QuestionModal
          studentName={caughtGoat.name}
          question={activeQuestion}
          questionNumber={currentQuestionNumber}
          totalQuestions={totalQuestions}
          selectedIndex={selectedAnswer}
          challengeText={challengeText}
          onSelectAnswer={handleSelectAnswer}
          onContinue={handleContinueAfterQuestion}
        />
      )}

      {/* Victory Summary Modal */}
      {phase === 'VICTORY' && (
        <VictoryModal
          score={score}
          totalQuestions={totalQuestions}
          records={records}
          onPlayAgain={handleResetGame}
        />
      )}

      {/* Teacher Class & Question Customization Modal */}
      {settingsOpen && (
        <ClassSettingsModal
          students={students}
          questions={allQuestions}
          catcherSettings={catcherSettings}
          onSave={handleSaveSettings}
          onClose={() => setSettingsOpen(false)}
        />
      )}
      {/* Offline Mode Status Banner (visible only when offline) */}
      <OfflineNotice />
    </div>
  );
}
