import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarCheck2 } from 'lucide-react';
import type { StudyEntry, Subject } from '../types/study';
import { calculateAnalytics } from '../utils/calculations';
import { formatDateReadable, formatDurationCompact, formatHoursValue, getTodayLocal } from '../utils/dateUtils';

interface AnalyticsViewProps {
  entries: StudyEntry[];
  subjects: Subject[];
  onOpenAddEntry: () => void;
  isDark: boolean;
}

const HEAT_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-[#F5F4EE] border-[#E5E5DD] dark:bg-[#1A1D1B] dark:border-[#2C322E]',
  1: 'bg-[#E8EFE4] border-[#CFDACA] dark:bg-[#263025] dark:border-[#374536]',
  2: 'bg-[#D3DFCE] border-[#B6C8B0] dark:bg-[#314030] dark:border-[#435641]',
  3: 'bg-[#B7C9B0] border-[#96AD8F] dark:bg-[#41553F] dark:border-[#556E52]',
  4: 'bg-[#93AD8D] border-[#76926F] dark:bg-[#536D50] dark:border-[#6A8867]',
};

type PeriodKey = '7d' | '14d' | '30d' | 'all';

const PERIODS: Array<{ key: PeriodKey; label: string }> = [
  { key: '7d', label: '7 Days' },
  { key: '14d', label: '14 Days' },
  { key: '30d', label: '30 Days' },
  { key: 'all', label: 'All Time' },
];

export function AnalyticsView({ entries, subjects, onOpenAddEntry, isDark }: AnalyticsViewProps) {
  const [period, setPeriod] = useState<PeriodKey>('14d');
  const today = getTodayLocal();

  const summary = useMemo(
    () => calculateAnalytics(entries, subjects, period, today),
    [entries, subjects, period, today],
  );

  const axisColor = isDark ? '#9E998F' : '#69736D';
  const gridColor = isDark ? '#2D332F' : '#ECEBE3';
  const tooltipStyle = {
    backgroundColor: isDark ? '#1C1F1D' : '#FFFFFF',
    border: `1px solid ${isDark ? '#39403C' : '#E5E5DD'}`,
    borderRadius: '8px',
    fontSize: '12px',
    color: isDark ? '#ECE9E2' : '#29332F',
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
            Trends, consistency, and subject comparisons calculated from your saved records.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Analytics time period"
          className="inline-flex rounded-lg bg-[#E9E8DF] p-1 dark:bg-[#262B28]"
        >
          {PERIODS.map((p) => (
            <button
              key={p.key}
              type="button"
              role="tab"
              aria-selected={period === p.key}
              onClick={() => setPeriod(p.key)}
              className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                period === p.key
                  ? 'bg-white text-[#29332F] shadow-xs dark:bg-[#343B37] dark:text-[#ECE9E2]'
                  : 'text-[#5B655F] hover:text-[#29332F] dark:text-[#A9A49A] dark:hover:text-[#ECE9E2]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </header>

      {/* Top KPI row */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#303632] dark:bg-[#202422]">
          <p className="text-xs font-medium text-[#69736D] dark:text-[#9E998F]">Total Study Hours</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
            {formatHoursValue(summary.totalHours)}h
          </p>
          <p className="mt-1 text-xs text-[#69736D] dark:text-[#9E998F]">{summary.periodLabel}</p>
        </div>

        <div className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#303632] dark:bg-[#202422]">
          <p className="text-xs font-medium text-[#69736D] dark:text-[#9E998F]">Total Sessions</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
            {summary.totalSessions}
          </p>
          <p className="mt-1 text-xs text-[#69736D] dark:text-[#9E998F]">Recorded entries</p>
        </div>

        <div className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#303632] dark:bg-[#202422]">
          <p className="text-xs font-medium text-[#69736D] dark:text-[#9E998F]">Average Session</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
            {summary.averageSessionMinutes}m
          </p>
          <p className="mt-1 text-xs text-[#69736D] dark:text-[#9E998F]">
            {formatDurationCompact(summary.averageSessionMinutes)} per session
          </p>
        </div>

        <div className="rounded-xl border border-[#DCE2D7] bg-[#E8EDE5] p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#374236] dark:bg-[#232A23]">
          <p className="text-xs font-medium text-[#4D5E4C] dark:text-[#A9B8A7]">Study Consistency</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
            {summary.consistencyPercent}%
          </p>
          <p className="mt-1 text-xs text-[#556654] tabular-nums dark:text-[#A3B0A1]">
            {summary.activeStudyDays} of {summary.totalDaysInWindow} active days
          </p>
        </div>
      </section>

      {summary.totalSessions === 0 ? (
        <section className="rounded-xl border border-[#E5E5DD] bg-white px-6 py-14 text-center dark:border-[#303632] dark:bg-[#202422]">
          <CalendarCheck2 className="mx-auto h-9 w-9 text-[#91A78F] dark:text-[#7D947B]" aria-hidden="true" />
          <p className="mt-3 font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Keep logging your sessions to unlock personalised insights.
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#69736D] dark:text-[#9E998F]">
            {entries.length === 0
              ? 'Your study journey starts here. Log your first session to see trends, subject comparisons, and daily consistency.'
              : `No study sessions recorded in ${summary.periodLabel.toLowerCase()}. Choose a broader time range or log a new session.`}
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
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Study Consistency Overview — compact calendar-style heatmap */}
          <section
            aria-labelledby="study-consistency-overview-heading"
            data-testid="analytics-consistency-overview"
            className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] lg:col-span-12 dark:border-[#303632] dark:bg-[#202422]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2
                  id="study-consistency-overview-heading"
                  className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]"
                >
                  Study Consistency Overview
                </h2>
                <p className="mt-0.5 text-xs text-[#69736D] dark:text-[#9E998F]">
                  Daily activity for {summary.periodLabel.toLowerCase()}
                  {summary.dailyActivityTruncated
                    ? ` (showing most recent ${summary.dailyActivityWindowDays} days)`
                    : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tabular-nums">
                <div>
                  <span className="text-[#69736D] dark:text-[#9E998F]">Active days </span>
                  <span className="font-mono font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                    {summary.activeStudyDays}
                  </span>
                </div>
                <div>
                  <span className="text-[#69736D] dark:text-[#9E998F]">Period length </span>
                  <span className="font-mono font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                    {summary.totalDaysInWindow} {summary.totalDaysInWindow === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <div>
                  <span className="text-[#69736D] dark:text-[#9E998F]">Sessions completed </span>
                  <span className="font-mono font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                    {summary.totalSessions}
                  </span>
                </div>
              </div>
            </div>

            {summary.dailyActivity.length <= 14 ? (
              <div className="mt-4 grid grid-cols-7 gap-2">
                {summary.dailyActivity.map((day) => (
                  <div
                    key={day.date}
                    title={`${formatDateReadable(day.date)}: ${day.minutes > 0 ? `${formatDurationCompact(day.minutes)} · ${day.sessionCount} ${day.sessionCount === 1 ? 'session' : 'sessions'}` : 'No sessions'}`}
                    aria-label={`${formatDateReadable(day.date)}, ${day.sessionCount} ${day.sessionCount === 1 ? 'session' : 'sessions'}, ${formatDurationCompact(day.minutes)}`}
                    className={`flex min-h-[68px] flex-col justify-between rounded-lg border p-2.5 transition-colors ${HEAT_CLASSES[day.heatLevel]} ${
                      day.isToday ? 'ring-2 ring-[#56708E]/70 ring-offset-1 dark:ring-[#829DB9] dark:ring-offset-[#202422]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-medium text-[#5B655F] dark:text-[#B5B0A5]">
                        {day.weekday}
                      </span>
                      {day.isToday && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#56708E] dark:bg-[#829DB9]" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
                        {day.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-[#4D5E4C] tabular-nums dark:text-[#C5D4C3]">
                        {day.minutes > 0 ? formatDurationCompact(day.minutes) : '—'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-10 md:grid-cols-15">
                  {summary.dailyActivity.map((day) => (
                    <div
                      key={day.date}
                      title={`${formatDateReadable(day.date)}: ${day.minutes > 0 ? `${formatDurationCompact(day.minutes)} · ${day.sessionCount} ${day.sessionCount === 1 ? 'session' : 'sessions'}` : 'No sessions'}`}
                      aria-label={`${formatDateReadable(day.date)}, ${day.sessionCount} ${day.sessionCount === 1 ? 'session' : 'sessions'}, ${formatDurationCompact(day.minutes)}`}
                      className={`flex h-10 flex-col items-center justify-center rounded-md border text-[10px] font-mono tabular-nums ${HEAT_CLASSES[day.heatLevel]} ${
                        day.isToday ? 'ring-2 ring-[#56708E]/70 ring-offset-1 dark:ring-[#829DB9] dark:ring-offset-[#202422]' : ''
                      }`}
                    >
                      <span className="text-[9px] text-[#4D5E4C] dark:text-[#CFD9CC]">
                        {day.date.slice(8)}
                      </span>
                      {day.sessionCount > 0 && (
                        <span className="text-[8px] leading-none text-[#3B4C3A] dark:text-[#DCE6D9]">
                          {day.sessionCount}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#69736D] dark:text-[#9E998F]">
              <span>
                A study day is any calendar date with at least one recorded session.
              </span>
              <div className="flex items-center gap-1.5">
                <span>Less</span>
                {([0, 1, 2, 3, 4] as const).map((lvl) => (
                  <span
                    key={lvl}
                    className={`inline-block h-3 w-3 rounded-sm border ${HEAT_CLASSES[lvl]}`}
                    aria-hidden="true"
                  />
                ))}
                <span>More</span>
              </div>
            </div>
          </section>
          {/* Daily study trend (Area chart — dusty blue) */}
          <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] lg:col-span-7 dark:border-[#303632] dark:bg-[#202422]">
            <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Daily Study Trend
            </h2>
            <p className="mt-0.5 mb-4 text-xs text-[#69736D] dark:text-[#9E998F]">
              Total hours studied per calendar day
            </p>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={summary.dailyTrend} margin={{ top: 6, right: 8, left: -18, bottom: 2 }}>
                  <defs>
                    <linearGradient id="dailyAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#627C9A" stopOpacity={0.30} />
                      <stop offset="95%" stopColor="#627C9A" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={18} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} unit="h" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val) => [`${formatHoursValue(Number(val ?? 0))} hours`, 'Studied']} />
                  <Area type="monotone" dataKey="hours" stroke="#627C9A" strokeWidth={2.2} fill="url(#dailyAreaGrad)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Subject-wise distribution (Donut chart) */}
          <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] lg:col-span-5 dark:border-[#303632] dark:bg-[#202422]">
            <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Subject Time Distribution
            </h2>
            <p className="mt-0.5 mb-3 text-xs text-[#69736D] dark:text-[#9E998F]">
              Share of total study time by subject
            </p>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.subjectDistribution}
                    dataKey="minutes"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {summary.subjectDistribution.map((item) => (
                      <Cell key={item.subjectId} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => [formatDurationCompact(Number(val ?? 0)), 'Time']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5 text-xs">
              {summary.subjectDistribution.map((item) => (
                <div key={item.subjectId} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2 text-[#4F5A54] dark:text-[#CFCBC1]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: item.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[#69736D] tabular-nums dark:text-[#9E998F]">
                    {formatHoursValue(item.hours)}h · {item.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Weekly trend (Bar chart — sage green) */}
          <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] lg:col-span-6 dark:border-[#303632] dark:bg-[#202422]">
            <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Weekly Study Trends
            </h2>
            <p className="mt-0.5 mb-4 text-xs text-[#69736D] dark:text-[#9E998F]">
              Rolling 7-day totals ending today
            </p>
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.weeklyTrend} margin={{ top: 6, right: 8, left: -18, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="weekLabel" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} unit="h" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val) => [`${formatHoursValue(Number(val ?? 0))} hours`, 'Weekly total']} />
                  <Bar dataKey="hours" fill="#81A8A0" radius={[5, 5, 0, 0]} maxBarSize={44} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Average confidence by subject */}
          <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] lg:col-span-6 dark:border-[#303632] dark:bg-[#202422]">
            <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Average Confidence by Subject
            </h2>
            <p className="mt-0.5 mb-4 text-xs text-[#69736D] dark:text-[#9E998F]">
              Scale from 1 (low) to 5 (very confident)
            </p>
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.confidenceBySubject} margin={{ top: 6, right: 8, left: -20, bottom: 2 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(val) => [`${Number(val ?? 0).toFixed(1)} / 5`, 'Avg confidence']} />
                  <Bar dataKey="avgConfidence" radius={[5, 5, 0, 0]} maxBarSize={44} isAnimationActive={false}>
                    {summary.confidenceBySubject.map((item) => (
                      <Cell key={item.subjectId} fill={item.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Subject study time comparison */}
          <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] lg:col-span-12 dark:border-[#303632] dark:bg-[#202422]">
            <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Subject Time Comparison
            </h2>
            <p className="mt-0.5 mb-4 text-xs text-[#69736D] dark:text-[#9E998F]">
              Total logged hours and session counts side by side ({summary.periodLabel})
            </p>
            <div className="space-y-3">
              {summary.subjectDistribution.map((item) => {
                const maxMins = summary.subjectDistribution[0]?.minutes || 1;
                const widthPct = Math.max(4, Math.round((item.minutes / maxMins) * 100));
                return (
                  <div key={item.subjectId}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                        {item.name}
                      </span>
                      <span className="font-mono text-[#5B655F] tabular-nums dark:text-[#A9A49A]">
                        {formatDurationCompact(item.minutes)} · {item.sessions} {item.sessions === 1 ? 'session' : 'sessions'}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECEBE3] dark:bg-[#2E3430]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
