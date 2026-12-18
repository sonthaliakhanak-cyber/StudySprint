import { useState } from 'react';
import { Archive, ArchiveRestore, ArrowLeft, Pencil, Plus } from 'lucide-react';
import { SUBJECT_COLORS, type StudyEntry, type Subject } from '../types/study';
import { formatDurationCompact } from '../utils/dateUtils';

interface SubjectsViewProps {
  subjects: Subject[];
  entries: StudyEntry[];
  onBack: () => void;
  onAddSubject: (name: string, color: string) => void;
  onUpdateSubject: (id: string, name: string, color: string) => void;
  onToggleArchive: (id: string) => void;
}

export function SubjectsView({
  subjects,
  entries,
  onBack,
  onAddSubject,
  onUpdateSubject,
  onToggleArchive,
}: SubjectsViewProps) {
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(SUBJECT_COLORS[0].hex);
  const [formError, setFormError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editError, setEditError] = useState('');

  const activeSubjects = subjects.filter((s) => !s.archived);
  const archivedSubjects = subjects.filter((s) => s.archived);

  const getStats = (subjectId: string) => {
    const matched = entries.filter((e) => e.subjectId === subjectId);
    const totalMinutes = matched.reduce((sum, e) => sum + e.durationMinutes, 0);
    return { count: matched.length, totalMinutes };
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) {
      setFormError('Please enter a subject name.');
      return;
    }
    if (subjects.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setFormError('A subject with that name already exists.');
      return;
    }
    onAddSubject(trimmed, newColor);
    setNewName('');
    setFormError('');
  };

  const startEdit = (subject: Subject) => {
    setEditingId(subject.id);
    setEditName(subject.name);
    setEditColor(subject.color);
    setEditError('');
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    const trimmed = editName.trim();
    if (!trimmed) {
      setEditError('Subject name cannot be empty.');
      return;
    }
    if (subjects.some((s) => s.id !== editingId && s.name.toLowerCase() === trimmed.toLowerCase())) {
      setEditError('Another subject already uses this name.');
      return;
    }
    onUpdateSubject(editingId, trimmed, editColor);
    setEditingId(null);
    setEditError('');
  };

  const renderSubjectRow = (subject: Subject) => {
    const stats = getStats(subject.id);
    const isEditing = editingId === subject.id;

    return (
      <li key={subject.id} className="py-4 first:pt-1 last:pb-1">
        {isEditing ? (
          <form onSubmit={saveEdit} className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                aria-label="Edit subject name"
                className="min-w-[180px] flex-1 rounded-lg border border-[#D4D3C9] bg-white px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#56708E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716]"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-lg px-3 py-2 text-xs font-medium text-[#5B655F] hover:bg-[#F0EFE7] dark:text-[#B9B4A9] dark:hover:bg-[#2A302C]"
              >
                Cancel
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {SUBJECT_COLORS.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setEditColor(c.hex)}
                  aria-label={`Select color ${c.name}`}
                  className={`h-7 w-7 rounded-full transition-transform ${
                    editColor === c.hex ? 'scale-110 ring-2 ring-[#56708E] ring-offset-2 dark:ring-[#829DB9] dark:ring-offset-[#202422]' : ''
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
            {editError && <p className="text-xs text-[#A0644E] dark:text-[#D9A28C]">{editError}</p>}
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="h-3.5 w-3.5 shrink-0 rounded-full"
                style={{ backgroundColor: subject.color }}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate font-heading text-sm font-semibold text-[#29332F] dark:text-[#ECE9E2]">
                  {subject.name}
                </p>
                <p className="text-xs text-[#69736D] tabular-nums dark:text-[#9E998F]">
                  {stats.count} {stats.count === 1 ? 'session' : 'sessions'} · {formatDurationCompact(stats.totalMinutes)} total
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => startEdit(subject)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-2.5 py-1 text-xs font-medium text-[#29332F] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#ECE9E2] dark:hover:bg-[#313834]"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onToggleArchive(subject.id)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E0DFD6] bg-[#FAF9F5] px-2.5 py-1 text-xs font-medium text-[#4F5A54] hover:bg-[#F0EFE7] dark:border-[#39403C] dark:bg-[#272C29] dark:text-[#D1CCC1] dark:hover:bg-[#313834]"
              >
                {subject.archived ? (
                  <>
                    <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restore</span>
                  </>
                ) : (
                  <>
                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Archive</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </li>
    );
  };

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
          Subjects
        </h1>
        <p className="mt-1 text-sm text-[#5B655F] dark:text-[#B9B4A9]">
          Manage subject names, chart colours, and active status. Historical records are preserved when archiving.
        </p>
      </header>

      <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#303632] dark:bg-[#202422]">
        <h2 className="mb-3 font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
          Add New Subject
        </h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Economics, Computer Science"
              aria-label="New subject name"
              className="min-w-[210px] flex-1 rounded-lg border border-[#D4D3C9] bg-[#FAF9F5] px-3 py-2 text-sm text-[#29332F] focus:border-[#627C9A] focus:bg-white focus:outline-none dark:border-[#3E4541] dark:bg-[#191C1A] dark:text-[#ECE9E2]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#56708E] px-4 py-2 text-sm font-medium text-white hover:bg-[#475F7B] dark:bg-[#6D88A6] dark:text-[#141716]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Subject</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-[#69736D] dark:text-[#9E998F]">Colour:</span>
            {SUBJECT_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setNewColor(c.hex)}
                aria-label={`Choose ${c.name}`}
                aria-pressed={newColor === c.hex}
                className={`h-7 w-7 rounded-full transition-transform ${
                  newColor === c.hex ? 'scale-110 ring-2 ring-[#56708E] ring-offset-2 dark:ring-[#829DB9] dark:ring-offset-[#202422]' : ''
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
          {formError && <p className="text-xs font-medium text-[#A0644E] dark:text-[#D9A28C]">{formError}</p>}
        </form>
      </section>

      <section className="rounded-xl border border-[#E5E5DD] bg-white p-5 shadow-[0_1px_3px_rgba(41,51,47,0.03)] dark:border-[#303632] dark:bg-[#202422]">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-base font-semibold text-[#29332F] dark:text-[#ECE9E2]">
            Active Subjects ({activeSubjects.length})
          </h2>
          <span className="text-xs text-[#69736D] dark:text-[#9E998F]">
            Shown in Add Entry dropdown
          </span>
        </div>
        {activeSubjects.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#69736D] dark:text-[#9E998F]">
            No active subjects yet. Add one above to start logging sessions.
          </p>
        ) : (
          <ul className="divide-y divide-[#EFEFE8] dark:divide-[#2D332F]">
            {activeSubjects.map(renderSubjectRow)}
          </ul>
        )}
      </section>

      {archivedSubjects.length > 0 && (
        <section className="rounded-xl border border-[#E5E5DD] bg-[#FAF9F5] p-5 dark:border-[#303632] dark:bg-[#1C1F1D]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-[#4F5A54] dark:text-[#CFCBC1]">
              Archived Subjects ({archivedSubjects.length})
            </h2>
            <span className="text-xs text-[#69736D] dark:text-[#9E998F]">
              Hidden from new entries and inactivity alerts
            </span>
          </div>
          <ul className="divide-y divide-[#E5E5DD] opacity-85 dark:divide-[#2D332F]">
            {archivedSubjects.map(renderSubjectRow)}
          </ul>
        </section>
      )}
    </div>
  );
}
