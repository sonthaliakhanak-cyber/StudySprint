import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  CONFIDENCE_OPTIONS,
  type EntryFilters,
  type StudyEntry,
  type Subject,
} from '../types/study';
import { formatDateShort, formatDurationCompact } from '../utils/dateUtils';
import { PomodoroTimer } from './PomodoroTimer';

interface RightUtilityPanelProps {
  subjects: Subject[];
  latestEntries: StudyEntry[];
  onSavePomodoroSession: (prefill: {
    subjectId: string;
    date: string;
    startTime: string;
    endTime: string;
  }) => void;
  onViewAll: (filters?: Partial<EntryFilters>) => void;
  onOpenAddEntry: () => void;
  onOpenEditEntry: (entry: StudyEntry) => void;
  onStartDeleteMode: () => void;
}

export function RightUtilityPanel({
  subjects,
  latestEntries,
  onSavePomodoroSession,
  onViewAll,
  onOpenAddEntry,
  onOpenEditEntry,
  onStartDeleteMode,
}: RightUtilityPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [durationFilter, setDurationFilter] = useState<EntryFilters['durationRange']>('all');

  const activeSubjects = subjects.filter((s) => !s.archived);
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const handleApplyQuickFilters = (e: React.FormEvent) => {
    e.preventDefault();
    onViewAll({
      search: searchQuery,
      subjectId: subjectFilter,
      dateFrom: dateFilter,
      dateTo: dateFilter,
      durationRange: durationFilter,
    });
  };

  return (
    <aside
      aria-label="Study utilities"
      className="space-y-4 border-t border-[#E5E5DD] bg-[#F0EFE7] p-4 xl:sticky xl:top-0 xl:h-screen xl:overflow-y-auto xl:border-t-0 xl:border-l dark:border-[#303632] dark:bg-[#1C1F1D]"
    >
      {/* A. Pomodoro Timer */}
      <PomodoroTimer
        activeSubjects={activeSubjects}
        onSavePomodoroSession={onSavePomodoroSession}
      />

      {/* B. Latest Five Entries */}
      <section
        aria-labelledby="latest-entries-heading"
        className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#303632] dark:bg-[#202422]"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id="latest-entries-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Latest Entries
          </h2>
          <button
            type="button"
            onClick={() => onViewAll()}
            className="text-xs font-medium text-[#56708E] hover:text-[#3E556F] whitespace-nowrap dark:text-[#9BB5D1] dark:hover:text-[#B8CBE0]"
          >
            View All
          </button>
        </div>

        {latestEntries.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#69736D] dark:text-[#9E998F]">
            No study sessions recorded yet.
          </p>
        ) : (
          <ul className="divide-y divide-[#EFEFE8] dark:divide-[#2D332F]">
            {latestEntries.map((entry) => {
              const subj = subjectMap.get(entry.subjectId);
              const conf = CONFIDENCE_OPTIONS.find((c) => c.value === entry.confidence);
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => onOpenEditEntry(entry)}
                    className="flex w-full items-center justify-between gap-2 py-2.5 text-left transition-colors hover:bg-[#F7F6F1] dark:hover:bg-[#262B28]"
                    title="Click to edit entry"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: subj?.color ?? '#758A99' }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                          {subj?.name ?? 'Unknown'}
                        </p>
                        <p className="text-[11px] text-[#69736D] tabular-nums dark:text-[#9E998F]">
                          {formatDateShort(entry.date)} · {formatDurationCompact(entry.durationMinutes)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm" title={conf?.label ?? ''} aria-label={`Confidence ${entry.confidence} out of 5`}>
                      {conf?.emoji ?? '•'}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* C. Quick Search & Filters */}
      <section
        aria-labelledby="quick-search-heading"
        className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#303632] dark:bg-[#202422]"
      >
        <h2 id="quick-search-heading" className="mb-3 font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
          Quick Search
        </h2>
        <form onSubmit={handleApplyQuickFilters} className="space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#919890]" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject, date, or mins"
              aria-label="Quick search entries"
              className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] py-2 pl-8 pr-2.5 text-xs text-[#29332F] placeholder:text-[#8E958E] focus:border-[#627C9A] focus:bg-white focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              aria-label="Filter by subject"
              className="rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-2 py-1.5 text-xs text-[#3C4640] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#D5D1C7]"
            >
              <option value="">All subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.archived ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
            <select
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value as EntryFilters['durationRange'])}
              aria-label="Filter by duration"
              className="rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-2 py-1.5 text-xs text-[#3C4640] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#D5D1C7]"
            >
              <option value="all">Any duration</option>
              <option value="short">Under 30m</option>
              <option value="medium">30–60m</option>
              <option value="long">Over 60m</option>
            </select>
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-2.5 py-1.5 text-xs text-[#3C4640] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#D5D1C7]"
          />
          <button
            type="submit"
            className="w-full rounded-lg border border-[#DCDCD2] bg-[#F5F4EE] px-3 py-2 text-xs font-medium text-[#29332F] transition-colors hover:bg-[#EAE9DF] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#ECE9E2] dark:hover:bg-[#313834]"
          >
            Open filtered entries
          </button>
        </form>
      </section>

      {/* D. Entry Controls */}
      <section aria-label="Entry controls" className="grid grid-cols-1 gap-2">
        <button
          type="button"
          onClick={onOpenAddEntry}
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#56708E] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Entry</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              if (latestEntries[0]) {
                onOpenEditEntry(latestEntries[0]);
              } else {
                onViewAll();
              }
            }}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#E0DFD6] bg-white px-3 py-2 text-xs font-medium text-[#29332F] transition-colors hover:bg-[#F7F6F1] whitespace-nowrap dark:border-[#39403C] dark:bg-[#202422] dark:text-[#ECE9E2] dark:hover:bg-[#2A302C]"
          >
            <Pencil className="h-3.5 w-3.5 text-[#56708E] dark:text-[#9BB5D1]" aria-hidden="true" />
            <span>Edit Entry</span>
          </button>
          <button
            type="button"
            onClick={onStartDeleteMode}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#E2C9BE] bg-white px-3 py-2 text-xs font-medium text-[#8C5642] transition-colors hover:bg-[#F9EFEA] whitespace-nowrap dark:border-[#5D4339] dark:bg-[#202422] dark:text-[#DFAC97] dark:hover:bg-[#312622]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete Entry</span>
          </button>
        </div>
      </section>
    </aside>
  );
}
