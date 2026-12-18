import { useEffect, useState } from 'react';
import { CalendarClock, Edit3, Plus } from 'lucide-react';
import type { ExamSettings } from '../types/study';
import { calculateExamCountdown, formatLocalDateTimeInput } from '../utils/dateUtils';

interface ExamCountdownCardProps {
  exam: ExamSettings | null;
  onSaveExam: (exam: ExamSettings | null) => void;
}

export function ExamCountdownCard({ exam, onSaveExam }: ExamCountdownCardProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(exam?.name ?? '');
  const [dateTime, setDateTime] = useState(exam?.dateTime ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const openEditor = () => {
    const fallback = new Date();
    fallback.setDate(fallback.getDate() + 14);
    fallback.setHours(9, 0, 0, 0);
    setName(exam?.name ?? '');
    setDateTime(exam?.dateTime ?? formatLocalDateTimeInput(fallback));
    setError('');
    setEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter an examination name.');
      return;
    }
    if (!dateTime) {
      setError('Please select a date and time.');
      return;
    }
    onSaveExam({ name: name.trim(), dateTime });
    setEditing(false);
  };

  const countdown = exam ? calculateExamCountdown(exam.dateTime, nowMs) : null;

  const formattedExamDate = countdown?.targetDate
    ? countdown.targetDate.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const formattedExamTime = countdown?.targetDate
    ? countdown.targetDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      })
    : '';

  return (
    <section
      aria-labelledby="exam-countdown-heading"
      className="flex h-full flex-col justify-between rounded-xl border border-[#DFDAEA] bg-[#F3F0F8] p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#3A3544] dark:bg-[#25222C]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[#74698E] dark:text-[#B3A9CA]" aria-hidden="true" />
          <h2 id="exam-countdown-heading" className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Exam Countdown
          </h2>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={openEditor}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[#5A536A] transition-colors hover:bg-[#E7E2F0] hover:text-[#2F2B38] whitespace-nowrap dark:text-[#C5BFD4] dark:hover:bg-[#322E3C]"
          >
            {exam ? (
              <>
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Set exam</span>
              </>
            )}
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="mt-4 space-y-3">
          <div>
            <label htmlFor="exam-name-input" className="mb-1 block text-xs font-medium text-[#534C62] dark:text-[#C5BFD4]">
              Examination name
            </label>
            <input
              id="exam-name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Physics Midterm"
              className="w-full rounded-lg border border-[#D4CDE0] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#74698E] focus:outline-none dark:border-[#494356] dark:bg-[#1B1921] dark:text-[#ECE9E2]"
            />
          </div>
          <div>
            <label htmlFor="exam-datetime-input" className="mb-1 block text-xs font-medium text-[#534C62] dark:text-[#C5BFD4]">
              Date and time
            </label>
            <input
              id="exam-datetime-input"
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full rounded-lg border border-[#D4CDE0] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#74698E] focus:outline-none dark:border-[#494356] dark:bg-[#1B1921] dark:text-[#ECE9E2]"
            />
          </div>
          {error && <p className="text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{error}</p>}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#5A536A] hover:bg-[#E7E2F0] dark:text-[#C5BFD4] dark:hover:bg-[#322E3C]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#56708E] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#475F7B] dark:bg-[#627C9A]"
            >
              Save
            </button>
          </div>
        </form>
      ) : !exam || !countdown?.valid ? (
        <div className="mt-5 flex flex-1 flex-col items-start justify-center">
          <p className="text-sm text-[#5A536A] dark:text-[#B9B4A9]">
            No upcoming examination set yet.
          </p>
          <button
            type="button"
            onClick={openEditor}
            className="mt-3 rounded-lg bg-[#56708E] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#475F7B] dark:bg-[#627C9A]"
          >
            Set examination
          </button>
        </div>
      ) : countdown.passed ? (
        <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
          <div>
            <p className="font-heading text-lg font-semibold text-[#29332F] dark:text-[#ECE9E2]">{exam.name}</p>
            <p className="mt-1 text-xs text-[#615A70] dark:text-[#B5AFC2]">
              {formattedExamDate} · {formattedExamTime}
            </p>
            <p className="mt-3 text-sm text-[#4D694B] dark:text-[#A3BBA0]">
              This examination date has passed. When you're ready, set your next exam to keep tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={openEditor}
            className="w-fit rounded-lg bg-[#56708E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#475F7B] dark:bg-[#627C9A]"
          >
            Set new exam
          </button>
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col justify-between gap-6">
          <div className="pt-2">
            <p className="font-heading text-xl font-semibold leading-snug tracking-tight text-[#29332F] dark:text-[#ECE9E2]">
              {exam.name}
            </p>
            <p className="mt-1.5 text-xs text-[#615A70] dark:text-[#B5AFC2]">
              {formattedExamDate} · {formattedExamTime}
            </p>
          </div>

          <div className="rounded-xl border border-[#DFDAEA] bg-white/80 p-4 dark:border-[#3A3544] dark:bg-[#1B1921]/70">
            <p className="mb-3 text-[11px] font-medium text-[#615A70] dark:text-[#B5AFC2]">
              Time remaining until exam
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="font-mono text-2xl font-semibold leading-none text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
                  {countdown.days}
                </p>
                <p className="mt-1.5 text-xs text-[#615A70] dark:text-[#B5AFC2]">
                  {countdown.days === 1 ? 'Day' : 'Days'}
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold leading-none text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
                  {countdown.hours}
                </p>
                <p className="mt-1.5 text-xs text-[#615A70] dark:text-[#B5AFC2]">
                  {countdown.hours === 1 ? 'Hour' : 'Hours'}
                </p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold leading-none text-[#29332F] tabular-nums dark:text-[#ECE9E2]">
                  {countdown.minutes}
                </p>
                <p className="mt-1.5 text-xs text-[#615A70] dark:text-[#B5AFC2]">
                  {countdown.minutes === 1 ? 'Min' : 'Mins'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
