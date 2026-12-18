import { useEffect } from 'react';
import { Award, CheckCircle2, Lock, X } from 'lucide-react';
import type { StreakData } from '../types/study';

interface StreakModalProps {
  open: boolean;
  streakData: StreakData;
  onClose: () => void;
}

const BADGE_PALETTES = [
  { unlocked: 'border-[#DCCBA6] bg-[#F7F1E2] dark:border-[#5D4F35] dark:bg-[#2E291F]', icon: 'bg-[#B9985A] text-white dark:bg-[#C5A66D] dark:text-[#171918]' },
  { unlocked: 'border-[#D4DEC9] bg-[#E8EDE5] dark:border-[#425241] dark:bg-[#252D25]', icon: 'bg-[#688066] text-white dark:bg-[#91A78F] dark:text-[#171918]' },
  { unlocked: 'border-[#E5CEC4] bg-[#F7ECE7] dark:border-[#553F37] dark:bg-[#302521]', icon: 'bg-[#B47A63] text-white dark:bg-[#C78E78] dark:text-[#171918]' },
  { unlocked: 'border-[#DFDAEA] bg-[#EEEBF5] dark:border-[#433D52] dark:bg-[#26232D]', icon: 'bg-[#74698E] text-white dark:bg-[#A49ABB] dark:text-[#171918]' },
  { unlocked: 'border-[#CAD8D4] bg-[#E6EFEC] dark:border-[#3A4D48] dark:bg-[#222B29]', icon: 'bg-[#5A827A] text-white dark:bg-[#81A8A0] dark:text-[#171918]' },
  { unlocked: 'border-[#CAD4DF] bg-[#EAEFF4] dark:border-[#3B4856] dark:bg-[#22272E]', icon: 'bg-[#56708E] text-white dark:bg-[#7A95B3] dark:text-[#171918]' },
];

export function StreakModal({ open, streakData, onClose }: StreakModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const unlockedCount = streakData.badges.filter((b) => b.unlocked).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171918]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="streak-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E5DD] bg-[#FBFBF8] p-6 shadow-xl dark:border-[#363D38] dark:bg-[#202422]">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="streak-modal-title" className="font-heading text-2xl font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Study Streak & Achievements
            </h2>
            <p className="mt-0.5 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
              {streakData.currentStreak > 0
                ? 'Keep up the steady rhythm — every distinct study day counts.'
                : 'Whenever you are ready, a single logged session starts a fresh streak.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close streak modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#69736D] hover:bg-[#ECEBE3] dark:text-[#B9B4A9] dark:hover:bg-[#2D332F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#DCCBA6] bg-[#F7F1E2] p-4 dark:border-[#5D4F35] dark:bg-[#2E291F]">
            <p className="text-xs font-medium text-[#7B612E] dark:text-[#D2B57B]">Current Streak</p>
            <p className="mt-1 flex items-baseline gap-1.5 font-mono text-3xl font-semibold text-[#47381B] tabular-nums dark:text-[#F0DCAD]">
              <span role="img" aria-hidden="true">🔥</span>
              {streakData.currentStreak}
              <span className="font-sans text-xs font-normal opacity-80">
                {streakData.currentStreak === 1 ? 'day' : 'days'}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E5DD] bg-white p-4 dark:border-[#303632] dark:bg-[#262B28]">
            <p className="text-xs font-medium text-[#5B655F] dark:text-[#B9B4A9]">Longest Streak</p>
            <p className="mt-1 flex items-baseline gap-1.5 font-mono text-3xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
              {streakData.longestStreak}
              <span className="font-sans text-xs font-normal text-[#69736D] dark:text-[#9E998F]">
                {streakData.longestStreak === 1 ? 'day' : 'days'}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E5DD] bg-white p-4 dark:border-[#303632] dark:bg-[#262B28]">
            <p className="text-xs font-medium text-[#5B655F] dark:text-[#B9B4A9]">Milestones Unlocked</p>
            <p className="mt-1 flex items-baseline gap-1.5 font-mono text-3xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
              {unlockedCount}
              <span className="font-sans text-xs font-normal text-[#69736D] dark:text-[#9E998F]">
                / {streakData.badges.length}
              </span>
            </p>
          </div>
        </div>

        <h3 className="mb-3 font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
          Milestone Badges
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {streakData.badges.map((badge, idx) => {
            const pct = Math.min(100, Math.round((badge.progressDays / badge.days) * 100));
            const palette = BADGE_PALETTES[idx % BADGE_PALETTES.length];
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 transition-colors ${
                  badge.unlocked
                    ? palette.unlocked
                    : 'border-[#E5E5DD] bg-white opacity-80 dark:border-[#303632] dark:bg-[#1B1E1C]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        badge.unlocked
                          ? palette.icon
                          : 'bg-[#F0EFE7] text-[#919890] dark:bg-[#282D2A] dark:text-[#707772]'
                      }`}
                    >
                      {badge.unlocked ? (
                        <Award className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Lock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <p className="font-heading text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                        {badge.title}
                      </p>
                      <p className="text-xs text-[#69736D] dark:text-[#A9A49A]">
                        {badge.requirement}
                      </p>
                    </div>
                  </div>
                  {badge.unlocked && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5D7A5B] dark:text-[#9BB298]" aria-label="Unlocked" />
                  )}
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-[#5B655F] dark:text-[#B9B4A9]">
                  {badge.description}
                </p>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between font-mono text-[11px] text-[#69736D] tabular-nums dark:text-[#9E998F]">
                    <span>{badge.unlocked ? 'Unlocked' : 'Progress'}</span>
                    <span>
                      {badge.progressDays} / {badge.days}d
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full ${
                        badge.unlocked ? 'bg-[#688066] dark:bg-[#9BB298]' : 'bg-[#627C9A] dark:bg-[#8CA6C2]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 text-xs text-[#69736D] dark:text-[#9E998F]">
          Streaks count distinct local calendar dates with at least one valid logged session. If you haven't studied yet today, your streak continues from yesterday until the day ends.
        </p>
      </div>
    </div>
  );
}
