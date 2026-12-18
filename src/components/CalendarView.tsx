import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-react';
import {
  CONFIDENCE_OPTIONS,
  type StudyEntry,
  type Subject,
} from '../types/study';
import { calculateCalendarMonth } from '../utils/calculations';
import {
  formatDateReadable,
  formatDurationCompact,
  formatHoursValue,
  formatTime12h,
  getMonthLabel,
  getTodayLocal,
} from '../utils/dateUtils';

interface CalendarViewProps {
  entries: StudyEntry[];
  subjects: Subject[];
  onOpenEditEntry: (entry: StudyEntry) => void;
  onQuickAddForDate: (date: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Calming sage-green reading-room heatmap scale
const HEAT_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-white border-[#E5E5DD] dark:bg-[#202422] dark:border-[#303632]',
  1: 'bg-[#EBF0E8] border-[#D2DCCB] dark:bg-[#263025] dark:border-[#374536]',
  2: 'bg-[#D7E2D2] border-[#B9CBB2] dark:bg-[#314030] dark:border-[#435641]',
  3: 'bg-[#BDCDB7] border-[#9BB193] dark:bg-[#41553F] dark:border-[#556E52]',
  4: 'bg-[#9CB495] border-[#7D9876] dark:bg-[#536D50] dark:border-[#6A8867]',
};

export function CalendarView({
  entries,
  subjects,
  onOpenEditEntry,
  onQuickAddForDate,
}: CalendarViewProps) {
  const today = getTodayLocal();
  const initialDate = new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(today);

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const cells = useMemo(
    () => calculateCalendarMonth(viewYear, viewMonth, entries, today),
    [viewYear, viewMonth, entries, today],
  );

  const selectedDayEntries = useMemo(
    () =>
      entries
        .filter((e) => e.date === selectedDate)
        .sort((a, b) => (a.startTime < b.startTime ? -1 : 1)),
    [entries, selectedDate],
  );

  const selectedDayMinutes = selectedDayEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
  const selectedSubjects = Array.from(
    new Set(selectedDayEntries.map((e) => e.subjectId)),
  ).map((id) => subjectMap.get(id)).filter((s): s is Subject => Boolean(s));

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const canAddSelectedDate = selectedDate <= today;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
            Monthly overview of your study hours. Select any day to inspect sessions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E0DFD6] bg-white text-[#4F5A54] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#202422] dark:text-[#D1CCC1] dark:hover:bg-[#2A302C]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[150px] text-center font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            {getMonthLabel(viewYear, viewMonth)}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E0DFD6] bg-white text-[#4F5A54] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#202422] dark:text-[#D1CCC1] dark:hover:bg-[#2A302C]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <section className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_3px_rgba(41,51,47,0.03)] sm:p-5 xl:col-span-8 dark:border-[#303632] dark:bg-[#202422]">
          <div className="mb-2 grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-[#69736D] dark:text-[#9E998F]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell) => {
              const isSelected = cell.date === selectedDate;
              return (
                <button
                  key={cell.date}
                  type="button"
                  onClick={() => setSelectedDate(cell.date)}
                  aria-label={`${formatDateReadable(cell.date)}, ${formatHoursValue(cell.totalHours)} hours`}
                  aria-pressed={isSelected}
                  className={`flex min-h-[58px] flex-col items-start justify-between rounded-lg border p-2 text-left transition-colors sm:min-h-[72px] ${
                    HEAT_CLASSES[cell.heatLevel]
                  } ${
                    !cell.inCurrentMonth ? 'opacity-40' : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-[#56708E] ring-offset-1 dark:ring-[#829DB9] dark:ring-offset-[#202422]'
                      : 'hover:border-[#627C9A]'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
                      cell.isToday
                        ? 'bg-[#56708E] text-white dark:bg-[#829DB9] dark:text-[#171918]'
                        : 'text-[#29332F] dark:text-[#ECE9E2]'
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#2F3B2E] tabular-nums dark:text-[#E1EAD8]">
                    {cell.totalMinutes > 0 ? `${formatHoursValue(cell.totalHours)}h` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#69736D] dark:text-[#9E998F]">
            <span>
              {entries.length === 0 ? 'Your study journey starts here. Log your first session!' : ''}
            </span>
            <div className="flex items-center gap-2">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className={`inline-block h-3.5 w-3.5 rounded-sm border ${HEAT_CLASSES[lvl]}`}
                  aria-hidden="true"
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] xl:col-span-4 dark:border-[#303632] dark:bg-[#202422]">
          <div className="flex items-start justify-between gap-2 border-b border-[#EFEFE8] pb-3.5 dark:border-[#303632]">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                {formatDateReadable(selectedDate)}
              </h2>
              <p className="mt-0.5 text-xs text-[#69736D] tabular-nums dark:text-[#9E998F]">
                {formatHoursValue(selectedDayMinutes / 60)} hrs · {selectedDayEntries.length}{' '}
                {selectedDayEntries.length === 1 ? 'session' : 'sessions'}
              </p>
            </div>
            {canAddSelectedDate && (
              <button
                type="button"
                onClick={() => onQuickAddForDate(selectedDate)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-2.5 py-1 text-xs font-medium text-[#29332F] hover:bg-[#F0EFE7] whitespace-nowrap dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#ECE9E2] dark:hover:bg-[#313834]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            )}
          </div>

          {selectedSubjects.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#4F5A54] dark:text-[#CFCBC1]">
              {selectedSubjects.map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: s.color }}
                    aria-hidden="true"
                  />
                  {s.name}
                </span>
              ))}
            </div>
          )}

          <div className="mt-4 flex-1">
            {selectedDayEntries.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-sm font-medium text-[#4F5A54] dark:text-[#C4BFB4]">
                  No study sessions recorded for this date.
                </p>
                <p className="mt-1 text-xs text-[#69736D] dark:text-[#9E998F]">
                  {entries.length === 0
                    ? 'Your study journey starts here. Log your first session!'
                    : canAddSelectedDate
                      ? 'Use the Add button above to record a session on this day.'
                      : 'Select today or an earlier date to log a study session.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#EFEFE8] dark:divide-[#2D332F]">
                {selectedDayEntries.map((entry) => {
                  const subj = subjectMap.get(entry.subjectId);
                  const conf = CONFIDENCE_OPTIONS.find((c) => c.value === entry.confidence);
                  return (
                    <li key={entry.id} className="flex items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: subj?.color ?? '#758A99' }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{subj?.name ?? 'Unknown'}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-[#69736D] tabular-nums dark:text-[#9E998F]">
                          {formatTime12h(entry.startTime)} – {formatTime12h(entry.endTime)} · {formatDurationCompact(entry.durationMinutes)} · {conf?.emoji} {entry.confidence}/5
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenEditEntry(entry)}
                        aria-label={`Edit ${subj?.name ?? 'entry'}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#768079] hover:bg-[#F0EFE7] hover:text-[#29332F] dark:hover:bg-[#2A302C] dark:hover:text-[#ECE9E2]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
