import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pause, Play, RotateCcw } from 'lucide-react';
import type { Subject } from '../types/study';
import { getSuggestedDurationForPomodoro } from '../utils/calculations';

type TimerMode = 'focus' | 'short-break' | 'long-break';

const MODE_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  'short-break': 5 * 60,
  'long-break': 15 * 60,
};

const MODE_LABELS: Record<TimerMode, string> = {
  focus: 'Focus',
  'short-break': 'Short Break',
  'long-break': 'Long Break',
};

interface PomodoroTimerProps {
  activeSubjects: Subject[];
  onSavePomodoroSession: (prefill: {
    subjectId: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => void;
}

export function PomodoroTimer({ activeSubjects, onSavePomodoroSession }: PomodoroTimerProps) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODE_DURATIONS.focus);
  const [isRunning, setIsRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [activeFocusSeconds, setActiveFocusSeconds] = useState(0);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [selectedSubjectId, setSelectedSubjectId] = useState(activeSubjects[0]?.id ?? '');
  const [completedNotification, setCompletedNotification] = useState<{
    mode: TimerMode;
    activeSeconds: number;
    subjectId: string;
    saved: boolean;
  } | null>(null);

  const lastTickRef = useRef<number | null>(null);
  const modeRef = useRef<TimerMode>(mode);
  const secondsLeftRef = useRef(secondsLeft);
  const activeFocusSecondsRef = useRef(activeFocusSeconds);
  const selectedSubjectIdRef = useRef(selectedSubjectId);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    selectedSubjectIdRef.current = selectedSubjectId;
  }, [selectedSubjectId]);

  useEffect(() => {
    if (activeSubjects.length === 0) {
      setSelectedSubjectId('');
      return;
    }
    if (!activeSubjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(activeSubjects[0].id);
    }
  }, [activeSubjects, selectedSubjectId]);

  useEffect(() => {
    if (!isRunning) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = Date.now();
    const intervalId = window.setInterval(() => {
      const now = Date.now();
      const elapsedSec = Math.max(1, Math.round((now - (lastTickRef.current ?? now)) / 1000));
      lastTickRef.current = now;

      const currentMode = modeRef.current;
      const nextSeconds = Math.max(0, secondsLeftRef.current - elapsedSec);
      secondsLeftRef.current = nextSeconds;
      setSecondsLeft(nextSeconds);

      let nextActiveFocus = activeFocusSecondsRef.current;
      if (currentMode === 'focus') {
        nextActiveFocus += elapsedSec;
        activeFocusSecondsRef.current = nextActiveFocus;
        setActiveFocusSeconds(nextActiveFocus);
      }

      if (nextSeconds === 0) {
        window.clearInterval(intervalId);
        lastTickRef.current = null;
        setIsRunning(false);
        setHasStarted(false);
        if (currentMode === 'focus') {
          setCompletedCycles((c) => c + 1);
          setCompletedNotification({
            mode: 'focus',
            activeSeconds: nextActiveFocus,
            subjectId: selectedSubjectIdRef.current,
            saved: false,
          });
        } else {
          setCompletedNotification({
            mode: currentMode,
            activeSeconds: 0,
            subjectId: selectedSubjectIdRef.current,
            saved: false,
          });
        }
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const switchMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    setHasStarted(false);
    modeRef.current = nextMode;
    setMode(nextMode);
    secondsLeftRef.current = MODE_DURATIONS[nextMode];
    setSecondsLeft(MODE_DURATIONS[nextMode]);
    activeFocusSecondsRef.current = 0;
    setActiveFocusSeconds(0);
  };

  const handleStartPause = () => {
    if (isRunning) {
      setIsRunning(false);
    } else {
      if (secondsLeftRef.current === 0) {
        secondsLeftRef.current = MODE_DURATIONS[mode];
        setSecondsLeft(MODE_DURATIONS[mode]);
        activeFocusSecondsRef.current = 0;
        setActiveFocusSeconds(0);
      }
      setCompletedNotification(null);
      setHasStarted(true);
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setHasStarted(false);
    secondsLeftRef.current = MODE_DURATIONS[mode];
    setSecondsLeft(MODE_DURATIONS[mode]);
    activeFocusSecondsRef.current = 0;
    setActiveFocusSeconds(0);
    setCompletedNotification(null);
  };

  const handleSaveCompleted = () => {
    if (!completedNotification || completedNotification.saved) return;
    const suggestion = getSuggestedDurationForPomodoro(
      Math.max(60, completedNotification.activeSeconds),
    );
    onSavePomodoroSession({
      subjectId: completedNotification.subjectId,
      date: suggestion.date,
      startTime: suggestion.startTime,
      endTime: suggestion.endTime,
    });
    setCompletedNotification({ ...completedNotification, saved: true });
  };

  const handleLogActiveEarly = () => {
    if (activeFocusSeconds < 60) return;
    setIsRunning(false);
    const suggestion = getSuggestedDurationForPomodoro(activeFocusSeconds);
    onSavePomodoroSession({
      subjectId: selectedSubjectId,
      date: suggestion.date,
      startTime: suggestion.startTime,
      endTime: suggestion.endTime,
    });
    activeFocusSecondsRef.current = 0;
    setActiveFocusSeconds(0);
    secondsLeftRef.current = MODE_DURATIONS[mode];
    setSecondsLeft(MODE_DURATIONS[mode]);
    setHasStarted(false);
  };

  const totalDuration = MODE_DURATIONS[mode];
  const progress = Math.min(1, Math.max(0, (totalDuration - secondsLeft) / totalDuration));
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section
      aria-labelledby="pomodoro-heading"
      className="rounded-xl border border-[#DCE2D7] bg-[#E8EDE5] p-4 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#374236] dark:bg-[#232A23]"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="pomodoro-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
          Pomodoro Timer
        </h2>
        <span className="font-mono text-xs text-[#596857] tabular-nums dark:text-[#A9B8A7]">
          {completedCycles} {completedCycles === 1 ? 'cycle' : 'cycles'}
        </span>
      </div>

      {/* Mode selector */}
      <div
        role="tablist"
        aria-label="Timer mode"
        className="grid grid-cols-3 gap-1 rounded-lg bg-[#DCE3D8] p-1 dark:bg-[#1B211B]"
      >
        {(['focus', 'short-break', 'long-break'] as TimerMode[]).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => switchMode(m)}
            className={`min-h-[30px] rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              mode === m
                ? 'bg-white text-[#29332F] shadow-xs dark:bg-[#2E372E] dark:text-[#ECE9E2]'
                : 'text-[#556354] hover:text-[#29332F] dark:text-[#A3B0A1] dark:hover:text-[#ECE9E2]'
            }`}
          >
            {m === 'focus' ? 'Focus' : m === 'short-break' ? 'Short' : 'Long'}
          </button>
        ))}
      </div>

      {/* Circular SVG progress — sage green focus ring */}
      <div className="my-4 flex flex-col items-center">
        <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-white/75 shadow-[inset_0_1px_2px_rgba(41,51,47,0.04)] dark:bg-[#1A1F1A]/80">
          <svg className="h-40 w-40 -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
            <circle
              cx="80"
              cy="80"
              r={radius}
              strokeWidth="8"
              fill="none"
              className="stroke-[#D7DFD2] dark:stroke-[#2F392F]"
            />
            <circle
              cx="80"
              cy="80"
              r={radius}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-300 ${
                mode === 'focus'
                  ? 'stroke-[#6F8B6C] dark:stroke-[#95B092]'
                  : 'stroke-[#627C9A] dark:stroke-[#8CA6C2]'
              }`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              data-testid="pomodoro-display"
              className="font-mono text-3xl font-semibold tracking-tight text-[#29332F] tabular-nums dark:text-[#ECE9E2]"
            >
              {mm}:{ss}
            </span>
            <span className="mt-0.5 text-xs text-[#5B655F] dark:text-[#A9B8A7]">
              {MODE_LABELS[mode]}
            </span>
          </div>
        </div>
      </div>

      {/* Subject selector for focus sessions */}
      {mode === 'focus' && (
        <div className="mb-3">
          <label htmlFor="pomodoro-subject" className="mb-1 block text-xs font-medium text-[#4D5A4C] dark:text-[#B5C2B3]">
            Focus subject
          </label>
          <select
            id="pomodoro-subject"
            value={selectedSubjectId}
            disabled={isRunning}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="w-full rounded-lg border border-[#CFD7C9] bg-white px-2.5 py-2 text-xs font-medium text-[#29332F] focus:border-[#688066] focus:outline-none disabled:opacity-60 dark:border-[#3E4A3D] dark:bg-[#191E19] dark:text-[#ECE9E2]"
          >
            {activeSubjects.length === 0 ? (
              <option value="">No active subjects</option>
            ) : (
              activeSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            )}
          </select>
        </div>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleStartPause}
          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#688066] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#576E55] dark:bg-[#7A9477] dark:text-[#171918] dark:hover:bg-[#8BA488]"
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{hasStarted && secondsLeft > 0 ? 'Resume' : 'Start'}</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset timer"
          className="inline-flex min-h-[40px] w-10 items-center justify-center rounded-lg border border-[#CFD7C9] bg-white text-[#4F5D4E] transition-colors hover:bg-[#F5F7F3] dark:border-[#3E4A3D] dark:bg-[#1B211B] dark:text-[#B5C2B3] dark:hover:bg-[#293229]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Save partial active time if paused with >= 1 minute focused */}
      {mode === 'focus' && !isRunning && activeFocusSeconds >= 60 && !completedNotification && (
        <button
          type="button"
          onClick={handleLogActiveEarly}
          className="mt-2.5 w-full rounded-lg border border-[#BAC7B6] bg-white/80 px-3 py-2 text-xs font-medium text-[#3F563D] transition-colors hover:bg-white dark:border-[#495748] dark:bg-[#1B211B] dark:text-[#B8CEB5]"
        >
          Log {Math.round(activeFocusSeconds / 60)} min focused session
        </button>
      )}

      {/* Completion notification */}
      {completedNotification && (
        <div
          role="status"
          className="mt-3 rounded-lg border border-[#C6D5C1] bg-white/90 p-3 text-xs text-[#2E3F2C] dark:border-[#435442] dark:bg-[#1B221B] dark:text-[#C9DAC7]"
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5D7A5B] dark:text-[#9BB298]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {completedNotification.mode === 'focus'
                  ? 'Focus session complete!'
                  : `${MODE_LABELS[completedNotification.mode]} finished!`}
              </p>
              {completedNotification.mode === 'focus' && !completedNotification.saved && (
                <>
                  <p className="mt-0.5 opacity-85">
                    Active focus time: {Math.max(1, Math.round(completedNotification.activeSeconds / 60))} min.
                  </p>
                  <button
                    type="button"
                    onClick={handleSaveCompleted}
                    className="mt-2 rounded-md bg-[#688066] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#576E55]"
                  >
                    Save as study entry
                  </button>
                </>
              )}
              {completedNotification.saved && (
                <p className="mt-0.5 opacity-85">Opened in Add Entry modal.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
