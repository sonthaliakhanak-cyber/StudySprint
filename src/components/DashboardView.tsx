import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Pencil,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  VERIFIED_QUOTES,
  type ExamSettings,
  type RoutePage,
  type SevenDayRow,
  type SevenDaySubjectTotal,
  type Subject,
  type SubjectConfidenceRanking,
  type SubjectInactivityAlert,
  type WeeklyGoalAlert,
  type WeeklyProgressData,
} from '../types/study';
import {
  formatDashboardHeaderDate,
  formatHoursValue,
  getDayOfYearIndex,
  getTodayLocal,
} from '../utils/dateUtils';
import { ExamCountdownCard } from './ExamCountdownCard';
import { SevenDayChartCard } from './SevenDayChartCard';

interface DashboardViewProps {
  displayName: string;
  weeklyProgress: WeeklyProgressData;
  onUpdateWeeklyTarget: (hours: number) => void;
  inactivityAlerts: SubjectInactivityAlert[];
  weeklyGoalAlert: WeeklyGoalAlert;
  onNavigate: (page: RoutePage) => void;
  onQuickAddForSubject: (subjectId: string) => void;
  exam: ExamSettings | null;
  onSaveExam: (exam: ExamSettings | null) => void;
  sevenDayRows: SevenDayRow[];
  sevenDaySubjects: Subject[];
  sevenDayTotals: SevenDaySubjectTotal[];
  sevenDayTotalMinutes: number;
  weakestSubject: SubjectConfidenceRanking | null;
  hasAnyEntries: boolean;
  onOpenAddEntry: () => void;
  isDark: boolean;
}

export function DashboardView({
  displayName,
  weeklyProgress,
  onUpdateWeeklyTarget,
  inactivityAlerts,
  weeklyGoalAlert,
  onNavigate,
  onQuickAddForSubject,
  exam,
  onSaveExam,
  sevenDayRows,
  sevenDaySubjects,
  sevenDayTotals,
  sevenDayTotalMinutes,
  weakestSubject,
  hasAnyEntries,
  onOpenAddEntry,
  isDark,
}: DashboardViewProps) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(weeklyProgress.weeklyTargetHours));
  const [goalError, setGoalError] = useState('');

  const today = getTodayLocal();
  const quoteIndex = getDayOfYearIndex(today) % VERIFIED_QUOTES.length;
  const dailyQuote = VERIFIED_QUOTES[quoteIndex];

  const handleGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(goalDraft);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 100) {
      setGoalError('Enter a target between 1 and 100 hours.');
      return;
    }
    onUpdateWeeklyTarget(Math.round(parsed * 2) / 2);
    setEditingGoal(false);
    setGoalError('');
  };

  const targetInt = Math.max(1, Math.ceil(weeklyProgress.weeklyTargetHours));
  const useDenseScroll = targetInt > 24;
  const tickStep = targetInt <= 16 ? 1 : 2;
  const ticks: number[] = [];
  for (let h = 0; h <= targetInt; h += tickStep) {
    ticks.push(h);
  }
  if (ticks[ticks.length - 1] !== targetInt) {
    ticks.push(targetInt);
  }

  return (
    <div className="space-y-6">
      {/* A. Dashboard heading, greeting, and current date */}
      <header className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
            Dashboard
          </h1>
          <p className="mt-0.5 text-[15px] text-[#5B655F] dark:text-[#B9B4A9]">
            Hello, <span className="font-semibold text-[#29332F] dark:text-[#ECE9E2]">{displayName || 'Student'}</span>!
          </p>
        </div>
        <p className="text-sm font-medium text-[#69736D] whitespace-nowrap dark:text-[#9E998F]">
          {formatDashboardHeaderDate(today)}
        </p>
      </header>

      {/* B. Compact inspirational quote — pale lavender card */}
      <section
        aria-label="Daily quotation"
        className="rounded-xl border border-[#E2DCEB] bg-[#EEEBF5] px-5 py-4 shadow-[0_1px_2px_rgba(41,51,47,0.03)] dark:border-[#3A3544] dark:bg-[#26232D]"
      >
        <blockquote className="font-serif text-[15.5px] italic leading-relaxed text-[#2F2B38] dark:text-[#E8E4F0]">
          “{dailyQuote.text}”
        </blockquote>
        <p className="mt-1.5 text-xs text-[#615A70] dark:text-[#B5AFC2]">
          <span className="font-semibold text-[#474154] dark:text-[#D5D0E0]">{dailyQuote.author}</span>
          <span aria-hidden="true"> · </span>
          <span>{dailyQuote.source}</span>
        </p>
      </section>

      {!hasAnyEntries && (
        <section
          aria-label="Getting started"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCE2D7] bg-[#E8EDE5] px-5 py-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#374236] dark:bg-[#232A23]"
        >
          <div>
            <p className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Your study journey starts here. Log your first session!
            </p>
            <p className="mt-0.5 text-xs text-[#4D5E4C] dark:text-[#B5C2B3]">
              Keep logging your sessions to unlock personalised insights, streaks, and weekly progress tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddEntry}
            className="min-h-[36px] rounded-lg bg-[#56708E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#475F7B] whitespace-nowrap dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
          >
            Log First Session
          </button>
        </section>
      )}

      {/* C. Weekly progress bar — clean warm white card with dusty blue / sage fill */}
      <section
        aria-labelledby="weekly-progress-heading"
        className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#303632] dark:bg-[#202422]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="weekly-progress-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Weekly Study Goal
            </h2>
            <p className="mt-1 text-sm text-[#5B655F] tabular-nums dark:text-[#B9B4A9]">
              <span className="font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                {formatHoursValue(weeklyProgress.weeklyHours)} / {formatHoursValue(weeklyProgress.weeklyTargetHours)} hours completed
              </span>
              <span aria-hidden="true" className="mx-2 text-[#C8C7BD] dark:text-[#4B524D]">·</span>
              <span>{Math.round(weeklyProgress.cappedPercentage)}%</span>
              {!weeklyProgress.achieved && (
                <>
                  <span aria-hidden="true" className="mx-2 text-[#C8C7BD] dark:text-[#4B524D]">·</span>
                  <span>{formatHoursValue(weeklyProgress.remainingHours)}h remaining</span>
                </>
              )}
            </p>
          </div>

          {!editingGoal ? (
            <button
              type="button"
              onClick={() => {
                setGoalDraft(String(weeklyProgress.weeklyTargetHours));
                setGoalError('');
                setEditingGoal(true);
              }}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-3 py-1 text-xs font-medium text-[#4F5A54] transition-colors hover:bg-[#F0EFE7] whitespace-nowrap dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#D1CCC1] dark:hover:bg-[#313834]"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              <span>Edit goal</span>
            </button>
          ) : (
            <form onSubmit={handleGoalSubmit} className="flex flex-wrap items-center gap-2">
              <label htmlFor="weekly-goal-input" className="sr-only">
                Weekly target hours
              </label>
              <input
                id="weekly-goal-input"
                type="number"
                step="0.5"
                min="1"
                max="100"
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
                className="w-20 rounded-lg border border-[#D4D3C9] bg-white px-2.5 py-1 text-xs font-mono tabular-nums text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#1A1D1B] dark:text-[#ECE9E2]"
              />
              <span className="text-xs text-[#69736D] dark:text-[#9E998F]">hrs</span>
              <button
                type="submit"
                className="rounded-lg bg-[#56708E] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#475F7B] dark:bg-[#627C9A]"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingGoal(false);
                  setGoalError('');
                }}
                className="rounded-lg px-2 py-1 text-xs font-medium text-[#5B655F] hover:bg-[#F0EFE7] dark:text-[#B9B4A9] dark:hover:bg-[#2B312E]"
              >
                Cancel
              </button>
              {goalError && (
                <p className="w-full text-xs text-[#A0644E] dark:text-[#D9A28C]">{goalError}</p>
              )}
            </form>
          )}
        </div>

        {/* Progress track + aligned hour ticks */}
        <div className={useDenseScroll ? 'mt-4 overflow-x-auto pb-1' : 'mt-4'}>
          <div className={useDenseScroll ? 'min-w-[640px]' : 'w-full'}>
            <div
              className="h-3.5 w-full overflow-hidden rounded-full bg-[#ECEBE3] dark:bg-[#2E3430]"
              role="progressbar"
              aria-valuenow={Math.round(weeklyProgress.cappedPercentage)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Weekly study goal progress"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  weeklyProgress.achieved
                    ? 'bg-[#6F8B6C] dark:bg-[#8FA98C]'
                    : 'bg-[#627C9A] dark:bg-[#7A95B3]'
                }`}
                style={{ width: `${weeklyProgress.cappedPercentage}%` }}
              />
            </div>

            <div className="relative mt-2 h-5 w-full">
              {ticks.map((hour) => {
                const leftPct = Math.min(100, (hour / weeklyProgress.weeklyTargetHours) * 100);
                const isFirst = hour === 0;
                const isLast = hour === targetInt;
                return (
                  <div
                    key={hour}
                    className="absolute top-0 flex flex-col items-center"
                    style={{
                      left: `${leftPct}%`,
                      transform: isFirst
                        ? 'translateX(0%)'
                        : isLast
                          ? 'translateX(-100%)'
                          : 'translateX(-50%)',
                    }}
                  >
                    <span className="h-1.5 w-px bg-[#CECDC2] dark:bg-[#434A45]" aria-hidden="true" />
                    <span
                      className={`mt-0.5 font-mono text-[10px] text-[#69736D] tabular-nums dark:text-[#989389] ${
                        !isFirst && !isLast && hour % 2 === 1 ? 'hidden sm:inline' : ''
                      }`}
                    >
                      {hour}h
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {weeklyProgress.exceededHours > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#4D694B] dark:text-[#A3BBA0]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Goal achieved — you're {formatHoursValue(weeklyProgress.exceededHours)}h ahead of your weekly target.
            </span>
          </p>
        )}
      </section>

      {/* D. COMPULSORY SMART ALERTS — calm ochre & muted terracotta */}
      <section
        aria-labelledby="smart-alerts-heading"
        data-testid="smart-alerts-section"
        className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#303632] dark:bg-[#202422]"
      >
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <h2 id="smart-alerts-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Smart Alerts
          </h2>
          <span className="text-xs text-[#69736D] dark:text-[#9E998F]">
            Updated live from your records
          </span>
        </div>

        <div className="space-y-2.5">
          {/* ALERT 2 — WEEKLY GOAL (subtle ochre / antique gold, or pale sage when achieved) */}
          <div
            data-testid="weekly-goal-alert"
            className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 text-sm ${
              weeklyGoalAlert.achieved
                ? 'border-[#CBD6C7] bg-[#E8EDE5] text-[#2D3E2C] dark:border-[#425241] dark:bg-[#283128] dark:text-[#C9DAC7]'
                : 'border-[#E2D4B7] bg-[#F7F1E2] text-[#4C3E22] dark:border-[#524630] dark:bg-[#2D271E] dark:text-[#E8D5AF]'
            }`}
          >
            {weeklyGoalAlert.achieved ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5D7A5B] dark:text-[#9BB298]" aria-hidden="true" />
            ) : (
              <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7A3E] dark:text-[#D2B57B]" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              <p className="font-medium leading-snug">{weeklyGoalAlert.message}</p>
              <p className="mt-0.5 text-xs opacity-80 tabular-nums">
                {formatHoursValue(weeklyGoalAlert.weeklyHours)} of {formatHoursValue(weeklyGoalAlert.weeklyTargetHours)} hours logged in the last 7 days
              </p>
            </div>
          </div>

          {/* ALERT 1 — SUBJECT INACTIVITY (calm muted terracotta) */}
          {inactivityAlerts.length === 0 ? (
            <div
              data-testid="inactivity-alert-empty"
              className="flex items-start gap-3 rounded-lg border border-[#D4DEC9] bg-[#EBF0E8] px-3.5 py-3 text-sm text-[#354434] dark:border-[#3A463A] dark:bg-[#252D26] dark:text-[#C7D7C5]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5D7A5B] dark:text-[#9BB298]" aria-hidden="true" />
              <p className="font-medium leading-snug">
                {hasAnyEntries
                  ? 'All active subjects have been studied within the last 3 days.'
                  : 'Add study sessions or subjects to track subject revision reminders.'}
              </p>
            </div>
          ) : (
            inactivityAlerts.map((alert) => (
              <div
                key={alert.subjectId}
                data-testid={`inactivity-alert-${alert.subjectId}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5CEC4] bg-[#F7ECE7] px-3.5 py-3 text-sm text-[#4F3227] dark:border-[#553F37] dark:bg-[#312622] dark:text-[#E8CEC2]"
              >
                <div className="flex min-w-0 items-start gap-3">
                  {alert.type === 'inactive' ? (
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#A86D57] dark:text-[#D59C86]" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A86D57] dark:text-[#D59C86]" aria-hidden="true" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium leading-snug">{alert.message}</p>
                    <p className="mt-0.5 text-xs opacity-80">
                      {alert.type === 'inactive' && alert.lastStudyDate
                        ? `Last studied on ${alert.lastStudyDate}`
                        : 'Active subject · No sessions recorded'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAddForSubject(alert.subjectId)}
                  className="ml-7 inline-flex min-h-[30px] items-center rounded-md border border-[#D8B8AA] bg-white/90 px-2.5 py-1 text-xs font-medium text-[#6B4233] transition-colors hover:bg-white whitespace-nowrap sm:ml-0 dark:border-[#6A4F44] dark:bg-[#231C19] dark:text-[#E8CEC2] dark:hover:bg-[#3A2E29]"
                >
                  Log session
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* E. Three horizontal navigation buttons */}
      <section aria-label="Subject quick navigation" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('subjects')}
          className="flex min-h-[54px] items-center justify-between rounded-xl border border-[#E5E5DD] bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(41,51,47,0.025)] transition-colors hover:border-[#627C9A]/50 hover:bg-[#F4F6F8] dark:border-[#303632] dark:bg-[#202422] dark:hover:border-[#7A95B3]/50 dark:hover:bg-[#262B28]"
        >
          <span className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 text-[#56708E] dark:text-[#8CA6C2]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">Subjects</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#919890]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('weakest')}
          className="flex min-h-[54px] items-center justify-between rounded-xl border border-[#E5E5DD] bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(41,51,47,0.025)] transition-colors hover:border-[#C78E78]/60 hover:bg-[#FAF4F1] dark:border-[#303632] dark:bg-[#202422] dark:hover:border-[#D29B85]/50 dark:hover:bg-[#292422]"
        >
          <span className="flex items-center gap-2.5">
            <TrendingDown className="h-4 w-4 text-[#A96F5A] dark:text-[#D59C86]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">Weakest</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#919890]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('strongest')}
          className="flex min-h-[54px] items-center justify-between rounded-xl border border-[#E5E5DD] bg-white px-4 py-3 text-left shadow-[0_1px_2px_rgba(41,51,47,0.025)] transition-colors hover:border-[#91A78F]/70 hover:bg-[#F1F5EF] dark:border-[#303632] dark:bg-[#202422] dark:hover:border-[#9BB298]/50 dark:hover:bg-[#242B24]"
        >
          <span className="flex items-center gap-2.5">
            <TrendingUp className="h-4 w-4 text-[#688066] dark:text-[#9BB298]" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">Strongest</span>
          </span>
          <ChevronRight className="h-4 w-4 text-[#919890]" aria-hidden="true" />
        </button>
      </section>

      {/* E2. Compact Weakest Subject highlight card */}
      <section
        aria-labelledby="dashboard-weakest-heading"
        data-testid="dashboard-weakest-card"
        className="rounded-xl border border-[#E6D5CC] bg-[#FAF3EF] px-5 py-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#4A3B34] dark:bg-[#2A2320]"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4 shrink-0 text-[#A96F5A] dark:text-[#D59C86]" aria-hidden="true" />
              <h2 id="dashboard-weakest-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                Weakest Subject
              </h2>
            </div>

            {!weakestSubject ? (
              <p className="mt-1.5 text-sm text-[#5B473F] dark:text-[#CDBBB2]">
                Not enough data to identify your weakest subject yet.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: weakestSubject.subjectColor }}
                    aria-hidden="true"
                  />
                  <span className="font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                    {weakestSubject.subjectName}
                  </span>
                  {weakestSubject.isTied && (
                    <span className="text-xs text-[#7D6156] dark:text-[#C4ABA0]">(tied lowest)</span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-[#5B473F] tabular-nums dark:text-[#D3C0B6]">
                  <span>
                    <strong className="font-mono text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                      {weakestSubject.averageConfidence.toFixed(1)}
                    </strong>{' '}
                    / 5 avg confidence
                  </span>
                  <span aria-hidden="true" className="text-[#CEB7AC] dark:text-[#5F4B42]">·</span>
                  <span>
                    {weakestSubject.sessionCount}{' '}
                    {weakestSubject.sessionCount === 1 ? 'session' : 'sessions'} recorded
                  </span>
                </div>

                <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#EADAD2] dark:bg-[#3F332E]">
                  <div
                    className="h-full rounded-full bg-[#C78E78] dark:bg-[#D29B85]"
                    style={{ width: `${Math.min(100, (weakestSubject.averageConfidence / 5) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {weakestSubject && !weakestSubject.archived ? (
              <button
                type="button"
                onClick={() => onQuickAddForSubject(weakestSubject.subjectId)}
                className="inline-flex min-h-[34px] items-center rounded-lg border border-[#D8B8AA] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#6B4233] transition-colors hover:bg-white whitespace-nowrap dark:border-[#6A4F44] dark:bg-[#231C19] dark:text-[#E8CEC2] dark:hover:bg-[#3A2E29]"
              >
                Log session
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAddEntry}
                className="inline-flex min-h-[34px] items-center rounded-lg border border-[#D8B8AA] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#6B4233] transition-colors hover:bg-white whitespace-nowrap dark:border-[#6A4F44] dark:bg-[#231C19] dark:text-[#E8CEC2] dark:hover:bg-[#3A2E29]"
              >
                Log session
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('weakest')}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#6B4233] hover:bg-[#EFE2DC] whitespace-nowrap dark:text-[#DFC4B8] dark:hover:bg-[#3A2E29]"
            >
              <span>View all</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* F & G. Exam Countdown beside 7-day subject-wise stacked bar chart */}
      <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-12">
        <div className="md:col-span-5">
          <ExamCountdownCard exam={exam} onSaveExam={onSaveExam} />
        </div>
        <div className="md:col-span-7">
          <SevenDayChartCard
            rows={sevenDayRows}
            activeSeriesSubjects={sevenDaySubjects}
            subjectTotals={sevenDayTotals}
            totalMinutes={sevenDayTotalMinutes}
            isDark={isDark}
          />
        </div>
      </div>
    </div>
  );
}
