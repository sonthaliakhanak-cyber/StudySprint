import { useEffect, useMemo, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import {
  type AppearanceSettings,
  type EntryFilters,
  type ExamSettings,
  type ProfileSettings,
  type RoutePage,
  type StudyEntry,
  type StudySprintState,
} from './types/study';
import {
  calculateAiCoachRecommendations,
  calculateSevenDayStackedData,
  calculateStreakAndBadges,
  calculateSubjectConfidenceRankings,
  calculateSubjectInactivityAlerts,
  calculateWeeklyGoalAlert,
  calculateWeeklyProgress,
  createEntryId,
  filterAndSortEntries,
  findOverlappingEntry,
  sortEntriesNewestFirst,
} from './utils/calculations';
import { getTodayLocal } from './utils/dateUtils';
import { createDemoState, createEmptyState, loadState, saveState } from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { RightUtilityPanel } from './components/RightUtilityPanel';
import { AllEntriesView } from './components/AllEntriesView';
import { AiCoachView } from './components/AiCoachView';
import { CalendarView } from './components/CalendarView';
import { AnalyticsView } from './components/AnalyticsView';
import { SubjectsView } from './components/SubjectsView';
import { ConfidenceRankingsView } from './components/ConfidenceRankingsView';
import { EntryModal } from './components/EntryModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { StreakModal } from './components/StreakModal';
import { SettingsModal } from './components/SettingsModal';

const DEFAULT_FILTERS: EntryFilters = {
  search: '',
  subjectId: '',
  dateFrom: '',
  dateTo: '',
  durationRange: 'all',
};

function useResolvedDark(theme: AppearanceSettings['theme']): boolean {
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false,
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return systemDark;
}

export default function App() {
  const [state, setState] = useState<StudySprintState>(() => loadState());
  const [activePage, setActivePage] = useState<RoutePage>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Filters & Delete mode for All Entries
  const [entryFilters, setEntryFilters] = useState<EntryFilters>(DEFAULT_FILTERS);
  const [deleteMode, setDeleteMode] = useState(false);

  // Modals
  const [entryModalState, setEntryModalState] = useState<{
    open: boolean;
    mode: 'add' | 'edit';
    entry: StudyEntry | null;
    prefill: { subjectId?: string; date?: string; startTime?: string; endTime?: string } | null;
  }>({ open: false, mode: 'add', entry: null, prefill: null });
  const [entryPendingDelete, setEntryPendingDelete] = useState<StudyEntry | null>(null);
  const [streakOpen, setStreakOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Brief unobtrusive toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Persist to localStorage whenever state changes
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Apply theme, font family, and text size to <html>
  const isDark = useResolvedDark(state.appearance.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    root.setAttribute('data-font', state.appearance.fontFamily);
    root.setAttribute('data-text-size', state.appearance.textSize);
  }, [isDark, state.appearance.fontFamily, state.appearance.textSize]);

  // Centralized derived calculations from single source of truth
  const today = getTodayLocal();

  const sortedEntries = useMemo(
    () => sortEntriesNewestFirst(state.entries),
    [state.entries],
  );

  const latestFiveEntries = useMemo(
    () => sortedEntries.slice(0, 5),
    [sortedEntries],
  );

  const filteredEntries = useMemo(
    () => filterAndSortEntries(state.entries, state.subjects, entryFilters),
    [state.entries, state.subjects, entryFilters],
  );

  const weeklyProgress = useMemo(
    () => calculateWeeklyProgress(state.entries, state.weeklyTargetHours, today),
    [state.entries, state.weeklyTargetHours, today],
  );

  const inactivityAlerts = useMemo(
    () => calculateSubjectInactivityAlerts(state.subjects, state.entries, today),
    [state.subjects, state.entries, today],
  );

  const weeklyGoalAlert = useMemo(
    () => calculateWeeklyGoalAlert(weeklyProgress.weeklyHours, state.weeklyTargetHours),
    [weeklyProgress.weeklyHours, state.weeklyTargetHours],
  );

  const sevenDayChart = useMemo(
    () => calculateSevenDayStackedData(state.subjects, state.entries, today),
    [state.subjects, state.entries, today],
  );

  const weakestRankings = useMemo(
    () => calculateSubjectConfidenceRankings(state.subjects, state.entries, 'asc'),
    [state.subjects, state.entries],
  );

  const strongestRankings = useMemo(
    () => calculateSubjectConfidenceRankings(state.subjects, state.entries, 'desc'),
    [state.subjects, state.entries],
  );

  const streakData = useMemo(
    () => calculateStreakAndBadges(state.entries, today),
    [state.entries, today],
  );

  const aiRecommendations = useMemo(
    () => calculateAiCoachRecommendations(state.subjects, state.entries, state.weeklyTargetHours, today),
    [state.subjects, state.entries, state.weeklyTargetHours, today],
  );

  // Navigation helpers
  const navigateTo = (page: RoutePage) => {
    setActivePage(page);
    if (page !== 'entries') {
      setDeleteMode(false);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleViewAllWithFilters = (partial?: Partial<EntryFilters>) => {
    if (partial) {
      setEntryFilters({
        ...DEFAULT_FILTERS,
        ...partial,
      });
    } else {
      setEntryFilters(DEFAULT_FILTERS);
    }
    setDeleteMode(false);
    navigateTo('entries');
  };

  const handleStartDeleteMode = () => {
    setEntryFilters(DEFAULT_FILTERS);
    setActivePage('entries');
    setDeleteMode(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Entry CRUD handlers
  const openAddEntry = (prefill?: { subjectId?: string; date?: string; startTime?: string; endTime?: string }) => {
    setEntryModalState({
      open: true,
      mode: 'add',
      entry: null,
      prefill: prefill ?? null,
    });
  };

  const openEditEntry = (entry: StudyEntry) => {
    setEntryModalState({
      open: true,
      mode: 'edit',
      entry,
      prefill: null,
    });
  };

  const handleSaveEntry = (data: {
    id?: string;
    date: string;
    startTime: string;
    endTime: string;
    subjectId: string;
    durationMinutes: number;
    confidence: 1 | 2 | 3 | 4 | 5;
  }) => {
    if (findOverlappingEntry(data.date, data.startTime, data.endTime, state.entries, data.id)) {
      showToast('Could not save: overlaps with an existing session');
      return;
    }

    if (data.id) {
      setState((prev) => {
        if (findOverlappingEntry(data.date, data.startTime, data.endTime, prev.entries, data.id)) {
          return prev;
        }
        return {
          ...prev,
          entries: prev.entries.map((entry) =>
            entry.id === data.id
              ? {
                  ...entry,
                  date: data.date,
                  startTime: data.startTime,
                  endTime: data.endTime,
                  subjectId: data.subjectId,
                  durationMinutes: data.durationMinutes,
                  confidence: data.confidence,
                }
              : entry,
          ),
        };
      });
      showToast('Study entry updated');
    } else {
      const newEntry: StudyEntry = {
        id: createEntryId(),
        date: data.date,
        startTime: data.startTime,
        endTime: data.endTime,
        subjectId: data.subjectId,
        durationMinutes: data.durationMinutes,
        confidence: data.confidence,
        createdAt: Date.now(),
      };
      setState((prev) => {
        if (findOverlappingEntry(data.date, data.startTime, data.endTime, prev.entries)) {
          return prev;
        }
        return {
          ...prev,
          entries: [newEntry, ...prev.entries],
        };
      });
      showToast('Study entry saved');
    }
  };

  const handleConfirmDelete = (entryId: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== entryId),
    }));
    setEntryPendingDelete(null);
    showToast('Study entry deleted');
  };

  // Subject CRUD handlers
  const handleAddSubject = (name: string, color: string) => {
    const newSubject = {
      id: `subj-${createEntryId().slice(0, 8)}`,
      name,
      color,
      archived: false,
      createdAt: today,
    };
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubject],
    }));
    showToast(`Added subject "${name}"`);
  };

  const handleUpdateSubject = (id: string, name: string, color: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, name, color } : s)),
    }));
    showToast(`Updated "${name}"`);
  };

  const handleToggleArchiveSubject = (id: string) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === id ? { ...s, archived: !s.archived } : s,
      ),
    }));
  };

  // Goal, Exam, Settings, Data Management
  const handleUpdateWeeklyTarget = (hours: number) => {
    setState((prev) => ({ ...prev, weeklyTargetHours: hours }));
    showToast(`Weekly goal updated to ${hours} hours`);
  };

  const handleSaveExam = (exam: ExamSettings | null) => {
    setState((prev) => ({ ...prev, exam }));
    showToast(exam ? 'Exam countdown saved' : 'Exam removed');
  };

  const handleSaveSettings = (appearance: AppearanceSettings, profile: ProfileSettings) => {
    setState((prev) => ({
      ...prev,
      appearance,
      profile,
    }));
    showToast('Settings saved');
  };

  const handleClearAllRecords = () => {
    setState((prev) => ({
      ...prev,
      entries: [],
      isDemoData: false,
    }));
    showToast('All study records cleared');
  };

  const handleRestoreDemoData = () => {
    const demo = createDemoState(getTodayLocal());
    setState((prev) => ({
      ...demo,
      appearance: prev.appearance,
    }));
    showToast('Default study records restored');
  };

  const handleStartEmptyHistory = () => {
    setState((prev) =>
      createEmptyState(
        {
          appearance: prev.appearance,
          profile: prev.profile,
          weeklyTargetHours: 10,
          exam: null,
        },
        getTodayLocal(),
      ),
    );
    showToast('Started with an empty history');
  };

  const isDashboard = activePage === 'dashboard';
  const subjectPendingDelete = entryPendingDelete
    ? state.subjects.find((s) => s.id === entryPendingDelete.subjectId)
    : undefined;

  return (
    <div className="min-h-screen bg-[#F7F6F1] text-[#29332F] dark:bg-[#171918] dark:text-[#ECE9E2]">
      {/* Compact mobile top bar (< lg) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5E5DD] bg-[#F0EFE7]/95 px-4 backdrop-blur-sm lg:hidden dark:border-[#303632] dark:bg-[#1C1F1D]/95">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#5B655F] hover:bg-[#E5E5DD]/60 dark:text-[#B9B4A9] dark:hover:bg-[#2A302C]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => navigateTo('dashboard')}
          className="font-heading text-lg font-semibold tracking-tight text-[#29332F] whitespace-nowrap dark:text-[#ECE9E2]"
        >
          StudySprint
        </button>

        <button
          type="button"
          onClick={() => openAddEntry()}
          aria-label="Add study entry"
          className="inline-flex h-10 items-center gap-1 rounded-lg bg-[#56708E] px-3 text-xs font-medium text-white hover:bg-[#475F7B] dark:bg-[#627C9A] dark:hover:bg-[#718BA8]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add</span>
        </button>
      </header>

      {/* Main Responsive 3-Panel Grid */}
      <div
        className={`grid min-h-screen grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] ${
          isDashboard ? 'xl:grid-cols-[220px_minmax(0,1fr)_320px]' : ''
        }`}
      >
        <Sidebar
          activePage={activePage}
          onNavigate={navigateTo}
          currentStreak={streakData.currentStreak}
          onOpenStreak={() => setStreakOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          profile={state.profile}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
        />

        <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <div className={isDashboard ? 'mx-auto max-w-4xl' : 'mx-auto max-w-6xl'}>
            {activePage === 'dashboard' && (
              <DashboardView
                displayName={state.profile.displayName}
                weeklyProgress={weeklyProgress}
                onUpdateWeeklyTarget={handleUpdateWeeklyTarget}
                inactivityAlerts={inactivityAlerts}
                weeklyGoalAlert={weeklyGoalAlert}
                onNavigate={navigateTo}
                onQuickAddForSubject={(subjectId) => openAddEntry({ subjectId })}
                exam={state.exam}
                onSaveExam={handleSaveExam}
                sevenDayRows={sevenDayChart.rows}
                sevenDaySubjects={sevenDayChart.activeSeriesSubjects}
                sevenDayTotals={sevenDayChart.subjectTotals}
                sevenDayTotalMinutes={sevenDayChart.totalMinutes}
                weakestSubject={weakestRankings[0] ?? null}
                hasAnyEntries={state.entries.length > 0}
                onOpenAddEntry={() => openAddEntry()}
                isDark={isDark}
              />
            )}

            {activePage === 'ai-coach' && (
              <AiCoachView
                recommendations={aiRecommendations}
                hasEntries={state.entries.length > 0}
                onQuickAddForSubject={(subjectId) => openAddEntry({ subjectId })}
                onOpenAddEntry={() => openAddEntry()}
              />
            )}

            {activePage === 'entries' && (
              <AllEntriesView
                entries={filteredEntries}
                totalEntriesCount={state.entries.length}
                subjects={state.subjects}
                filters={entryFilters}
                onUpdateFilters={setEntryFilters}
                onResetFilters={() => setEntryFilters(DEFAULT_FILTERS)}
                deleteMode={deleteMode}
                onToggleDeleteMode={() => setDeleteMode((d) => !d)}
                onOpenAddEntry={() => openAddEntry()}
                onOpenEditEntry={openEditEntry}
                onRequestDeleteEntry={setEntryPendingDelete}
              />
            )}

            {activePage === 'calendar' && (
              <CalendarView
                entries={state.entries}
                subjects={state.subjects}
                onOpenEditEntry={openEditEntry}
                onQuickAddForDate={(date) => openAddEntry({ date })}
              />
            )}

            {activePage === 'analytics' && (
              <AnalyticsView
                entries={state.entries}
                subjects={state.subjects}
                onOpenAddEntry={() => openAddEntry()}
                isDark={isDark}
              />
            )}

            {activePage === 'subjects' && (
              <SubjectsView
                subjects={state.subjects}
                entries={state.entries}
                onBack={() => navigateTo('dashboard')}
                onAddSubject={handleAddSubject}
                onUpdateSubject={handleUpdateSubject}
                onToggleArchive={handleToggleArchiveSubject}
              />
            )}

            {activePage === 'weakest' && (
              <ConfidenceRankingsView
                variant="weakest"
                rankings={weakestRankings}
                onBack={() => navigateTo('dashboard')}
                onQuickAddForSubject={(subjectId) => openAddEntry({ subjectId })}
                onOpenAddEntry={() => openAddEntry()}
              />
            )}

            {activePage === 'strongest' && (
              <ConfidenceRankingsView
                variant="strongest"
                rankings={strongestRankings}
                onBack={() => navigateTo('dashboard')}
                onQuickAddForSubject={(subjectId) => openAddEntry({ subjectId })}
                onOpenAddEntry={() => openAddEntry()}
              />
            )}
          </div>
        </main>

        {/* Right utility panel displayed on the main dashboard */}
        {isDashboard && (
          <div className="lg:col-start-2 xl:col-start-3">
            <RightUtilityPanel
              subjects={state.subjects}
              latestEntries={latestFiveEntries}
              onSavePomodoroSession={(prefill) => openAddEntry(prefill)}
              onViewAll={handleViewAllWithFilters}
              onOpenAddEntry={() => openAddEntry()}
              onOpenEditEntry={openEditEntry}
              onStartDeleteMode={handleStartDeleteMode}
            />
          </div>
        )}
      </div>

      {/* Modals */}
      <EntryModal
        open={entryModalState.open}
        mode={entryModalState.mode}
        initialEntry={entryModalState.entry}
        prefill={entryModalState.prefill}
        subjects={state.subjects}
        existingEntries={state.entries}
        onClose={() => setEntryModalState((prev) => ({ ...prev, open: false }))}
        onSave={handleSaveEntry}
      />

      <ConfirmDeleteModal
        entry={entryPendingDelete}
        subject={subjectPendingDelete}
        onCancel={() => setEntryPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <StreakModal
        open={streakOpen}
        streakData={streakData}
        onClose={() => setStreakOpen(false)}
      />

      <SettingsModal
        open={settingsOpen}
        appearance={state.appearance}
        profile={state.profile}
        onClose={() => setSettingsOpen(false)}
        onSave={handleSaveSettings}
        onClearAllRecords={handleClearAllRecords}
        onRestoreDemoData={handleRestoreDemoData}
        onStartEmptyHistory={handleStartEmptyHistory}
      />

      {/* Unobtrusive status toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#3C4640] bg-[#29332F] px-4 py-2.5 text-xs font-medium text-[#F7F6F1] shadow-md dark:border-[#E5E5DD]/20 dark:bg-[#ECE9E2] dark:text-[#171918]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
