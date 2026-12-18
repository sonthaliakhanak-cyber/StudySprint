import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import type { StudyEntry, Subject } from '../types/study';
import { formatDateReadable, formatDurationCompact, formatTime12h } from '../utils/dateUtils';

interface ConfirmDeleteModalProps {
  entry: StudyEntry | null;
  subject: Subject | undefined;
  onCancel: () => void;
  onConfirm: (entryId: string) => void;
}

export function ConfirmDeleteModal({
  entry,
  subject,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, onCancel]);

  if (!entry) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171918]/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E5E5DD] bg-[#FBFBF8] p-6 shadow-xl dark:border-[#363D38] dark:bg-[#202422]">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F3DFD6] text-[#A0644E] dark:bg-[#3A2B26] dark:text-[#D59C86]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="confirm-delete-title" className="font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">
              Delete this study entry?
            </h2>
            <p className="mt-1 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
              This will permanently remove the session and recalculate your totals, charts, alerts, and streak.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#E5E5DD] bg-white px-3.5 py-2.5 text-sm dark:border-[#303632] dark:bg-[#262B28]">
          <p className="font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            {subject?.name ?? 'Unknown Subject'}
          </p>
          <p className="mt-0.5 text-xs text-[#69736D] tabular-nums dark:text-[#9E998F]">
            {formatDateReadable(entry.date)} · {formatTime12h(entry.startTime)} – {formatTime12h(entry.endTime)} ({formatDurationCompact(entry.durationMinutes)})
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] rounded-lg border border-[#E0DFD6] bg-white px-4 py-2 text-sm font-medium text-[#4F5A54] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#D1CCC1] dark:hover:bg-[#313834]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(entry.id)}
            className="min-h-[40px] rounded-lg bg-[#A86D57] px-4 py-2 text-sm font-medium text-white hover:bg-[#935B46]"
          >
            Delete Entry
          </button>
        </div>
      </div>
    </div>
  );
}
