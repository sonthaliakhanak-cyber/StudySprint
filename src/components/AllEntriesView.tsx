import { MinusCircle, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import {
  CONFIDENCE_OPTIONS,
  type EntryFilters,
  type StudyEntry,
  type Subject,
} from '../types/study';
import {
  formatDateReadable,
  formatDurationCompact,
  formatTime12h,
} from '../utils/dateUtils';

interface AllEntriesViewProps {
  entries: StudyEntry[];
  totalEntriesCount: number;
  subjects: Subject[];
  filters: EntryFilters;
  onUpdateFilters: (next: EntryFilters) => void;
  onResetFilters: () => void;
  deleteMode: boolean;
  onToggleDeleteMode: () => void;
  onOpenAddEntry: () => void;
  onOpenEditEntry: (entry: StudyEntry) => void;
  onRequestDeleteEntry: (entry: StudyEntry) => void;
}

export function AllEntriesView({
  entries,
  totalEntriesCount,
  subjects,
  filters,
  onUpdateFilters,
  onResetFilters,
  deleteMode,
  onToggleDeleteMode,
  onOpenAddEntry,
  onOpenEditEntry,
  onRequestDeleteEntry,
}: AllEntriesViewProps) {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const hasActiveFilter = Boolean(
    filters.search.trim() ||
      filters.subjectId ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.durationRange !== 'all',
  );

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-[28px] font-semibold tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
            All Entries
          </h1>
          <p className="mt-1 text-sm text-[#5B655F] tabular-nums dark:text-[#B9B4A9]">
            Showing {entries.length} of {totalEntriesCount} study {totalEntriesCount === 1 ? 'session' : 'sessions'}, newest first
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleDeleteMode}
            aria-pressed={deleteMode}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
              deleteMode
                ? 'border-[#D8B5A6] bg-[#F7ECE7] text-[#6B4233] dark:border-[#6A4F44] dark:bg-[#312622] dark:text-[#E8CEC2]'
                : 'border-[#E0DFD6] bg-white text-[#29332F] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#202422] dark:text-[#ECE9E2] dark:hover:bg-[#2A302C]'
            }`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>{deleteMode ? 'Done deleting' : 'Delete mode'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddEntry}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#56708E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#475F7B] whitespace-nowrap dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Entry</span>
          </button>
        </div>
      </header>

      {/* Filters bar */}
      <section
        aria-label="Filter study entries"
        className="rounded-xl border border-[#E5E5DD] bg-white p-4 shadow-[0_1px_2px_rgba(41,51,47,0.025)] dark:border-[#303632] dark:bg-[#202422]"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1">
            <label htmlFor="entries-search" className="mb-1 block text-xs font-medium text-[#69736D] dark:text-[#9E998F]">
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-[#919890]" aria-hidden="true" />
              <input
                id="entries-search"
                type="text"
                value={filters.search}
                onChange={(e) => onUpdateFilters({ ...filters, search: e.target.value })}
                placeholder="Subject, date..."
                className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] py-2 pl-8 pr-3 text-sm text-[#29332F] placeholder:text-[#8E958E] focus:border-[#627C9A] focus:bg-white focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="entries-subject" className="mb-1 block text-xs font-medium text-[#69736D] dark:text-[#9E998F]">
              Subject
            </label>
            <select
              id="entries-subject"
              value={filters.subjectId}
              onChange={(e) => onUpdateFilters({ ...filters, subjectId: e.target.value })}
              className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            >
              <option value="">All subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.archived ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="entries-from" className="mb-1 block text-xs font-medium text-[#69736D] dark:text-[#9E998F]">
              From date
            </label>
            <input
              id="entries-from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onUpdateFilters({ ...filters, dateFrom: e.target.value })}
              className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            />
          </div>

          <div>
            <label htmlFor="entries-to" className="mb-1 block text-xs font-medium text-[#69736D] dark:text-[#9E998F]">
              To date
            </label>
            <input
              id="entries-to"
              type="date"
              value={filters.dateTo}
              onChange={(e) => onUpdateFilters({ ...filters, dateTo: e.target.value })}
              className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            />
          </div>

          <div>
            <label htmlFor="entries-duration" className="mb-1 block text-xs font-medium text-[#69736D] dark:text-[#9E998F]">
              Duration
            </label>
            <select
              id="entries-duration"
              value={filters.durationRange}
              onChange={(e) =>
                onUpdateFilters({
                  ...filters,
                  durationRange: e.target.value as EntryFilters['durationRange'],
                })
              }
              className="w-full rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            >
              <option value="all">Any duration</option>
              <option value="short">Under 30 minutes</option>
              <option value="medium">30 – 60 minutes</option>
              <option value="long">Over 60 minutes</option>
            </select>
          </div>
        </div>

        {hasActiveFilter && (
          <div className="mt-3 flex items-center justify-end border-t border-[#EFEFE8] pt-3 dark:border-[#303632]">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[#5B655F] hover:bg-[#F0EFE7] hover:text-[#29332F] dark:text-[#B9B4A9] dark:hover:bg-[#2A302C]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          </div>
        )}
      </section>

      {deleteMode && (
        <div className="rounded-lg border border-[#E5CEC4] bg-[#F7ECE7] px-4 py-2.5 text-xs font-medium text-[#5B382A] dark:border-[#553F37] dark:bg-[#312622] dark:text-[#E8CEC2]">
          Delete mode is active. Click the circular minus button beside any entry to confirm deletion.
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-[#E5E5DD] bg-white shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#303632] dark:bg-[#202422]">
        {entries.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              {totalEntriesCount === 0
                ? 'Your study journey starts here. Log your first session!'
                : 'No entries match your active filters'}
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-[#69736D] dark:text-[#9E998F]">
              {totalEntriesCount === 0
                ? 'Record your study sessions to track progress, maintain streaks, and unlock personalised insights.'
                : 'Try adjusting or resetting your filters to view more records.'}
            </p>
            {totalEntriesCount === 0 ? (
              <button
                type="button"
                onClick={onOpenAddEntry}
                className="mt-5 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#56708E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log First Session</span>
              </button>
            ) : hasActiveFilter ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-4 rounded-lg border border-[#E0DFD6] px-3.5 py-2 text-xs font-medium text-[#29332F] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:text-[#ECE9E2] dark:hover:bg-[#2A302C]"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-[#E5E5DD] bg-[#F5F4EE] text-xs font-semibold text-[#5B655F] dark:border-[#303632] dark:bg-[#262B28] dark:text-[#B2AEA4]">
                <tr>
                  {deleteMode && <th className="w-12 px-4 py-3 text-center">Remove</th>}
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Start</th>
                  <th className="px-4 py-3">Finish</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3 text-right">Duration</th>
                  <th className="px-4 py-3">Confidence</th>
                  <th className="px-4 py-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEFE8] dark:divide-[#2D332F]">
                {entries.map((entry) => {
                  const subj = subjectMap.get(entry.subjectId);
                  const conf = CONFIDENCE_OPTIONS.find((c) => c.value === entry.confidence);
                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-[#FAF9F5] dark:hover:bg-[#262B28]/70"
                    >
                      {deleteMode && (
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => onRequestDeleteEntry(entry)}
                            aria-label={`Delete ${subj?.name ?? 'entry'} on ${entry.date}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#A0644E] transition-colors hover:bg-[#F3DFD6] dark:text-[#D59C86] dark:hover:bg-[#3A2B26]"
                          >
                            <MinusCircle className="h-5 w-5" />
                          </button>
                        </td>
                      )}
                      <td className="px-4 py-3 font-medium text-[#29332F] tabular-nums whitespace-nowrap dark:text-[#ECE9E2]">
                        {formatDateReadable(entry.date)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#5B655F] tabular-nums whitespace-nowrap dark:text-[#B9B4A9]">
                        {formatTime12h(entry.startTime)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#5B655F] tabular-nums whitespace-nowrap dark:text-[#B9B4A9]">
                        {formatTime12h(entry.endTime)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 font-medium text-[#29332F] dark:text-[#ECE9E2]">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: subj?.color ?? '#758A99' }}
                            aria-hidden="true"
                          />
                          {subj?.name ?? 'Unknown'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-[#29332F] tabular-nums whitespace-nowrap dark:text-[#ECE9E2]">
                        {formatDurationCompact(entry.durationMinutes)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#4F5A54] dark:text-[#CFCBC1]">
                          <span className="text-base leading-none" role="img" aria-hidden="true">
                            {conf?.emoji}
                          </span>
                          <span className="tabular-nums">{entry.confidence}/5</span>
                          <span className="text-[#B8BDB7] dark:text-[#555C57]" aria-hidden="true">·</span>
                          <span className="text-[#69736D] dark:text-[#9E998F]">{conf?.shortLabel}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenEditEntry(entry)}
                          aria-label={`Edit ${subj?.name ?? 'entry'} on ${entry.date}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#768079] transition-colors hover:bg-[#ECEBE3] hover:text-[#29332F] dark:text-[#9E998F] dark:hover:bg-[#313834] dark:hover:text-[#ECE9E2]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
