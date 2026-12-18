import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SevenDayRow, SevenDaySubjectTotal, Subject } from '../types/study';
import { formatDurationCompact, formatHoursValue } from '../utils/dateUtils';

interface SevenDayChartCardProps {
  rows: SevenDayRow[];
  activeSeriesSubjects: Subject[];
  subjectTotals: SevenDaySubjectTotal[];
  totalMinutes: number;
  isDark: boolean;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number;
    color?: string;
    dataKey?: string;
  }>;
  label?: string;
}

function StackedChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const nonZero = payload.filter((item) => (item.value ?? 0) > 0);
  if (nonZero.length === 0) {
    return (
      <div className="rounded-lg border border-[#E5E5DD] bg-white px-3 py-2 text-xs shadow-sm dark:border-[#39403C] dark:bg-[#1C1F1D]">
        <p className="font-semibold text-[#29332F] dark:text-[#ECE9E2]">{label}</p>
        <p className="mt-0.5 text-[#69736D] dark:text-[#9E998F]">No study sessions</p>
      </div>
    );
  }
  const totalHrs = nonZero.reduce((sum, p) => sum + (p.value ?? 0), 0);
  return (
    <div className="rounded-lg border border-[#E5E5DD] bg-white px-3 py-2.5 text-xs shadow-sm dark:border-[#39403C] dark:bg-[#1C1F1D]">
      <div className="mb-1.5 flex items-center justify-between gap-4 border-b border-[#EFEFE8] pb-1 dark:border-[#303632]">
        <span className="font-semibold text-[#29332F] dark:text-[#ECE9E2]">{label}</span>
        <span className="font-mono font-semibold text-[#4F6885] tabular-nums dark:text-[#9BB5D1]">
          {formatHoursValue(totalHrs)}h
        </span>
      </div>
      <div className="space-y-1">
        {nonZero.map((entry) => (
          <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#5B655F] dark:text-[#C4BFB4]">
              <span
                className="inline-block h-2 w-2 rounded-sm"
                style={{ backgroundColor: entry.color }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-mono font-medium text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
              {formatHoursValue(entry.value ?? 0)}h
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SevenDayChartCard({
  rows,
  activeSeriesSubjects,
  subjectTotals,
  totalMinutes,
  isDark,
}: SevenDayChartCardProps) {
  const axisColor = isDark ? '#9E998F' : '#69736D';
  const gridColor = isDark ? '#2D332F' : '#ECEBE3';

  return (
    <section
      aria-labelledby="seven-day-chart-heading"
      className="flex h-full flex-col rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#303632] dark:bg-[#202422]"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 id="seven-day-chart-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Last 7 Days by Subject
          </h2>
          <p className="mt-0.5 text-xs text-[#69736D] dark:text-[#9E998F]">
            Stacked study hours including today
          </p>
        </div>
        <span className="font-mono text-sm font-semibold text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
          {formatDurationCompact(totalMinutes)} total
        </span>
      </div>

      {activeSeriesSubjects.length === 0 ? (
        <div className="flex min-h-[210px] flex-1 flex-col items-center justify-center text-center">
          <p className="font-heading text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Your study journey starts here. Log your first session!
          </p>
          <p className="mt-1 text-xs text-[#69736D] dark:text-[#9E998F]">
            Once you log sessions in the past 7 days, your subject breakdown will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 6, right: 6, left: -18, bottom: 2 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="h"
                  allowDecimals
                />
                <Tooltip content={<StackedChartTooltip />} cursor={{ fill: isDark ? 'rgba(236,233,226,0.04)' : 'rgba(41,51,47,0.04)' }} />
                {activeSeriesSubjects.map((subject, index) => (
                  <Bar
                    key={subject.id}
                    dataKey={subject.id}
                    name={subject.name}
                    stackId="study"
                    fill={subject.color}
                    maxBarSize={38}
                    isAnimationActive={false}
                    radius={
                      index === activeSeriesSubjects.length - 1
                        ? [4, 4, 0, 0]
                        : [0, 0, 0, 0]
                    }
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 border-t border-[#EFEFE8] pt-3 dark:border-[#303632]">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {subjectTotals.map((item) => (
                <div key={item.subjectId} className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: item.subjectColor }}
                    aria-hidden="true"
                  />
                  <span className="text-[#4F5A54] dark:text-[#CFCBC1]">{item.subjectName}</span>
                  <span className="font-mono text-[#69736D] tabular-nums dark:text-[#9E998F]">
                    {formatHoursValue(item.totalHours)}h
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
