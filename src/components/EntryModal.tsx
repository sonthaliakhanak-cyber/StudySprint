import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CONFIDENCE_OPTIONS,
  type EntryFormInput,
  type StudyEntry,
  type Subject,
} from '../types/study';
import {
  findOverlappingEntry,
  validateEntryInput,
  type EntryValidationResult,
} from '../utils/calculations';
import {
  calculateDurationMinutes,
  formatDurationCompact,
  formatTime12h,
  getNowMinutesLocal,
  getTodayLocal,
  minutesToTime24,
} from '../utils/dateUtils';

interface EntryModalProps {
  open: boolean;
  mode: 'add' | 'edit';
  initialEntry?: StudyEntry | null;
  prefill?: {
    subjectId?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
  } | null;
  subjects: Subject[];
  existingEntries: StudyEntry[];
  onClose: () => void;
  onSave: (data: {
    id?: string;
    date: string;
    startTime: string;
    endTime: string;
    subjectId: string;
    durationMinutes: number;
    confidence: 1 | 2 | 3 | 4 | 5;
  }) => void;
}

export function EntryModal({
  open,
  mode,
  initialEntry,
  prefill,
  subjects,
  existingEntries,
  onClose,
  onSave,
}: EntryModalProps) {
  const activeSubjects = subjects.filter((s) => !s.archived);
  const selectableSubjects =
    mode === 'edit' && initialEntry
      ? subjects.filter(
          (s) => !s.archived || s.id === initialEntry.subjectId,
        )
      : activeSubjects;

  const [date, setDate] = useState(getTodayLocal());
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('17:00');
  const [subjectId, setSubjectId] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [errors, setErrors] = useState<EntryValidationResult['errors']>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (mode === 'edit' && initialEntry) {
      setDate(initialEntry.date);
      setStartTime(initialEntry.startTime);
      setEndTime(initialEntry.endTime);
      setSubjectId(initialEntry.subjectId);
      setConfidence(initialEntry.confidence);
    } else {
      const today = getTodayLocal();
      const nowM = getNowMinutesLocal();
      const safeEnd = Math.max(0, Math.min(nowM, 23 * 60 + 59));
      const safeStart = Math.max(0, safeEnd - Math.min(45, safeEnd));
      setDate(prefill?.date ?? today);
      setStartTime(prefill?.startTime ?? minutesToTime24(safeStart));
      setEndTime(prefill?.endTime ?? minutesToTime24(safeEnd));
      setSubjectId(prefill?.subjectId ?? activeSubjects[0]?.id ?? '');
      setConfidence(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mode, initialEntry?.id, prefill?.subjectId, prefill?.date, prefill?.startTime, prefill?.endTime]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const calculatedDuration = calculateDurationMinutes(startTime, endTime);
  const subjectNameById = new Map(subjects.map((s) => [s.id, s.name]));
  const liveOverlap = findOverlappingEntry(
    date,
    startTime,
    endTime,
    existingEntries,
    mode === 'edit' && initialEntry ? initialEntry.id : undefined,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input: EntryFormInput = {
      date,
      startTime,
      endTime,
      subjectId,
      confidence,
    };
    const validIds = new Set(selectableSubjects.map((s) => s.id));
    const result = validateEntryInput(
      input,
      validIds,
      getTodayLocal(),
      getNowMinutesLocal(),
      existingEntries,
      mode === 'edit' && initialEntry ? initialEntry.id : undefined,
      subjectNameById,
    );
    if (!result.valid || !result.durationMinutes || confidence === null) {
      setErrors(result.errors);
      return;
    }
    onSave({
      id: mode === 'edit' && initialEntry ? initialEntry.id : undefined,
      date,
      startTime,
      endTime,
      subjectId,
      durationMinutes: result.durationMinutes,
      confidence: confidence as 1 | 2 | 3 | 4 | 5,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171918]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entry-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E5E5DD] bg-[#FBFBF8] p-6 shadow-xl dark:border-[#363D38] dark:bg-[#202422]">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 id="entry-modal-title" className="font-heading text-xl font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              {mode === 'edit' ? 'Edit Study Entry' : 'Add Study Entry'}
            </h2>
            <p className="mt-0.5 text-xs text-[#69736D] dark:text-[#9E998F]">
              Duration is calculated automatically from your start and finish times.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#69736D] hover:bg-[#ECEBE3] dark:text-[#B9B4A9] dark:hover:bg-[#2D332F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="entry-date" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
              Date
            </label>
            <input
              id="entry-date"
              type="date"
              max={getTodayLocal()}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setErrors((prev) => ({ ...prev, date: undefined, general: undefined }));
              }}
              className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            />
            {errors.date && (
              <p className="mt-1 text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{errors.date}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="entry-start" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Starting time
              </label>
              <input
                id="entry-start"
                type="time"
                value={startTime}
                onChange={(e) => {
                  setStartTime(e.target.value);
                  setErrors((prev) => ({ ...prev, startTime: undefined, endTime: undefined, general: undefined }));
                }}
                className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm font-mono text-[#29332F] tabular-nums focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
              />
              {errors.startTime && (
                <p className="mt-1 text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{errors.startTime}</p>
              )}
            </div>
            <div>
              <label htmlFor="entry-end" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
                Finishing time
              </label>
              <input
                id="entry-end"
                type="time"
                value={endTime}
                onChange={(e) => {
                  setEndTime(e.target.value);
                  setErrors((prev) => ({ ...prev, endTime: undefined, general: undefined }));
                }}
                className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm font-mono text-[#29332F] tabular-nums focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
              />
              {errors.endTime && (
                <p className="mt-1 text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{errors.endTime}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#DCE2D7] bg-[#E8EDE5] px-3.5 py-2.5 text-sm dark:border-[#374236] dark:bg-[#232A23]">
            <span className="text-[#4D5E4C] dark:text-[#B5C2B3]">Calculated duration</span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                calculatedDuration !== null && calculatedDuration > 0
                  ? 'text-[#395237] dark:text-[#B8CEB5]'
                  : 'text-[#A0644E] dark:text-[#D9A28C]'
              }`}
            >
              {calculatedDuration !== null && calculatedDuration > 0
                ? `${calculatedDuration} minutes (${formatDurationCompact(calculatedDuration)})`
                : 'Select a valid time range'}
            </span>
          </div>

          {(errors.general || liveOverlap) && (
            <div
              role="alert"
              data-testid="overlap-warning"
              className="rounded-lg border border-[#E5CEC4] bg-[#F7ECE7] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#5B382A] dark:border-[#553F37] dark:bg-[#312622] dark:text-[#E8CEC2]"
            >
              {errors.general ??
                `Overlaps with ${subjectNameById.get(liveOverlap!.subjectId) ?? 'another session'} (${formatTime12h(liveOverlap!.startTime)}–${formatTime12h(liveOverlap!.endTime)}) on this date. Adjust the start or finish time before saving.`}
            </div>
          )}

          <div>
            <label htmlFor="entry-subject" className="mb-1 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
              Subject
            </label>
            <select
              id="entry-subject"
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setErrors((prev) => ({ ...prev, subjectId: undefined }));
              }}
              className="w-full rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            >
              <option value="">Select a subject...</option>
              {selectableSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}{s.archived ? ' (Archived)' : ''}
                </option>
              ))}
            </select>
            {errors.subjectId && (
              <p className="mt-1 text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{errors.subjectId}</p>
            )}
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
              Confidence rating
            </span>
            <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Confidence rating">
              {CONFIDENCE_OPTIONS.map((opt) => {
                const selected = confidence === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setConfidence(opt.value);
                      setErrors((prev) => ({ ...prev, confidence: undefined }));
                    }}
                    className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-center transition-colors ${
                      selected
                        ? 'border-[#627C9A] bg-[#E8EEF4] text-[#29332F] dark:border-[#829DB9] dark:bg-[#27313C] dark:text-[#ECE9E2]'
                        : 'border-[#E0DFD6] bg-white text-[#5B655F] hover:bg-[#F5F4EE] dark:border-[#39403C] dark:bg-[#191C1A] dark:text-[#B9B4A9] dark:hover:bg-[#262B28]'
                    }`}
                  >
                    <span className="text-2xl leading-none" role="img" aria-hidden="true">
                      {opt.emoji}
                    </span>
                    <span className="text-[10px] font-medium leading-tight">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.confidence && (
              <p className="mt-1.5 text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{errors.confidence}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E5DD] pt-4 dark:border-[#303632]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-[#E0DFD6] bg-white px-4 py-2 text-sm font-medium text-[#4F5A54] transition-colors hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#D1CCC1] dark:hover:bg-[#313834]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-[#56708E] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716] dark:hover:bg-[#829DB9]"
            >
              {mode === 'edit' ? 'Save Changes' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
