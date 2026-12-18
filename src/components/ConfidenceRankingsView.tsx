import { ArrowLeft, Info } from 'lucide-react';
import type { SubjectConfidenceRanking } from '../types/study';
import { formatDurationCompact } from '../utils/dateUtils';

interface ConfidenceRankingsViewProps {
  variant: 'weakest' | 'strongest';
  rankings: SubjectConfidenceRanking[];
  onBack: () => void;
  onQuickAddForSubject: (subjectId: string) => void;
  onOpenAddEntry: () => void;
}

export function ConfidenceRankingsView({
  variant,
  rankings,
  onBack,
  onQuickAddForSubject,
  onOpenAddEntry,
}: ConfidenceRankingsViewProps) {
  const isWeakest = variant === 'weakest';

  return (
    <div className="space-y-6">
      <header>
        <button
          type="button"
          onClick={onBack}
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#69736D] hover:text-[#29332F] dark:text-[#9E998F] dark:hover:text-[#ECE9E2]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </button>
        <h1 className="font-heading text-[28px] font-semibold tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
          {isWeakest ? 'Weakest Subjects' : 'Strongest Subjects'}
        </h1>
        <p className="mt-1 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
          {isWeakest
            ? 'Subjects ordered from lowest to highest average confidence — opportunities for calm, focused review.'
            : 'Subjects ordered from highest to lowest average confidence rating.'}
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-xl border border-[#DFDAEA] bg-[#F3F0F8] px-4 py-3 text-xs text-[#4F485E] dark:border-[#3A3544] dark:bg-[#25222C] dark:text-[#C8C2D6]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#74698E] dark:text-[#B3A9CA]" aria-hidden="true" />
        <p className="leading-relaxed">
          Average confidence is calculated across all recorded sessions for each subject as{' '}
          <span className="font-semibold text-[#2F2B38] dark:text-[#ECE9E2]">
            (Sum of confidence ratings ÷ Number of recorded sessions)
          </span>
          . Subjects without any rated sessions are excluded. Tied averages share the same rank.
        </p>
      </div>

      {rankings.length === 0 ? (
        <section className="rounded-xl border border-[#E5E5DD] bg-white px-6 py-14 text-center dark:border-[#303632] dark:bg-[#202422]">
          <p className="font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            {isWeakest
              ? 'Not enough data to identify your weakest subject yet.'
              : 'Not enough data to identify your strongest subject yet.'}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#69736D] dark:text-[#9E998F]">
            Keep logging your sessions with confidence ratings to unlock subject comparisons and personalised insights.
          </p>
          <button
            type="button"
            onClick={onOpenAddEntry}
            className="mt-5 min-h-[38px] rounded-lg bg-[#56708E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
          >
            Log First Session
          </button>
        </section>
      ) : (
        <section className="divide-y divide-[#EFEFE8] rounded-xl border border-[#E5E5DD] bg-white shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:divide-[#2D332F] dark:border-[#303632] dark:bg-[#202422]">
          {rankings.map((item) => {
            const pct = Math.min(100, (item.averageConfidence / 5) * 100);
            // Calm, non-judgmental reading-room tones: terracotta -> antique gold -> sage
            const barColor =
              item.averageConfidence <= 2.5
                ? 'bg-[#C78E78] dark:bg-[#D29B85]'
                : item.averageConfidence < 3.8
                  ? 'bg-[#C5A66D] dark:bg-[#D2B57B]'
                  : 'bg-[#91A78F] dark:bg-[#9BB298]';
            return (
              <div
                key={item.subjectId}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="w-10 shrink-0 font-mono text-sm font-semibold text-[#69736D] tabular-nums dark:text-[#9E998F]">
                    #{item.rank}{item.isTied ? '=' : ''}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.subjectColor }}
                        aria-hidden="true"
                      />
                      <h2 className="truncate font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                        {item.subjectName}
                      </h2>
                      {item.archived && (
                        <span className="text-xs text-[#919890]">(Archived)</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-[#69736D] tabular-nums dark:text-[#9E998F]">
                      {item.sessionCount} {item.sessionCount === 1 ? 'session' : 'sessions'} · {formatDurationCompact(item.totalMinutes)} logged
                    </p>
                    <div className="mt-2 h-2 w-full max-w-xs overflow-hidden rounded-full bg-[#ECEBE3] dark:bg-[#2E3430]">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
                      {item.averageConfidence.toFixed(1)}
                      <span className="text-sm font-normal text-[#919890]"> / 5</span>
                    </p>
                  </div>
                  {!item.archived && (
                    <button
                      type="button"
                      onClick={() => onQuickAddForSubject(item.subjectId)}
                      className="rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-3 py-1.5 text-xs font-medium text-[#29332F] hover:bg-[#F0EFE7] whitespace-nowrap dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#ECE9E2] dark:hover:bg-[#313834]"
                    >
                      Log session
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
