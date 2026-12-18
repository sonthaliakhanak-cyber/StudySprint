import type { StudyEntry, StudySprintState, Subject } from '../types/study';
import { addDays, formatLocalDateTimeInput, getNowMinutesLocal, getTodayLocal, minutesToTime24 } from './dateUtils';

export const STORAGE_KEY = 'studysprint_data_v1';
export const CURRENT_SCHEMA_VERSION = 1;

export function createDefaultAppearance() {
  return {
    theme: 'light' as const,
    fontFamily: 'plus-jakarta' as const,
    textSize: 'medium' as const,
  };
}

export function createDefaultProfile() {
  return {
    displayName: 'Alex',
    className: 'Grade 11 (Demo)',
    age: '',
    gender: 'prefer-not-to-say' as const,
    avatarId: 'sunrise',
  };
}

export function createDemoSubjects(todayStr: string = getTodayLocal()): Subject[] {
  const created = addDays(todayStr, -21);
  return [
    { id: 'subj-math', name: 'Mathematics', color: '#627C9A', archived: false, createdAt: created },
    { id: 'subj-physics', name: 'Physics', color: '#81A8A0', archived: false, createdAt: created },
    { id: 'subj-chemistry', name: 'Chemistry', color: '#C5A66D', archived: false, createdAt: created },
    { id: 'subj-literature', name: 'Literature', color: '#C78E78', archived: false, createdAt: created },
    { id: 'subj-biology', name: 'Biology', color: '#91A78F', archived: false, createdAt: created },
    { id: 'subj-history', name: 'World History', color: '#A49ABB', archived: false, createdAt: created },
  ];
}

const LEGACY_COLOR_MAP: Record<string, string> = {
  '#6366F1': '#627C9A',
  '#14B8A6': '#81A8A0',
  '#D97706': '#C5A66D',
  '#E11D48': '#C78E78',
  '#0284C7': '#91A78F',
  '#8B5CF6': '#A49ABB',
  '#10B981': '#91A78F',
  '#64748B': '#758A99',
  '#C2410C': '#C78E78',
  '#A21CAF': '#A49ABB',
};

/**
 * Generates fictional demonstration records relative to today's local date.
 * Invariants guaranteed:
 * - Default weekly goal: 10 hours.
 * - Last 7 days total = 420 minutes = 7.0 hours (3.0 hours short -> triggers Weekly Goal Alert).
 * - Chemistry most recent session is 4 full days ago (triggers Subject Inactivity Alert).
 * - World History has 0 logged sessions (triggers Never Studied reminder).
 * - Physics has the lowest average confidence (2.3 / 5).
 * - Current streak spans 7 consecutive calendar days (today through -6).
 */
export function createDemoEntries(
  todayStr: string = getTodayLocal(),
  nowMinutes: number = getNowMinutesLocal(),
): StudyEntry[] {
  // Keep today's demo session timestamps safely in the past even early in the day
  const safeBioEnd = Math.min(nowMinutes > 120 ? nowMinutes - 20 : 120, 17 * 60 + 30);
  const bioEnd = Math.max(95, safeBioEnd);
  const bioStart = bioEnd - 30;
  const mathEnd = Math.max(60, bioStart - 15);
  const mathStart = mathEnd - 60;

  const baseNow = Date.now();
  let seq = 0;
  const make = (
    dayOffset: number,
    startTime: string,
    endTime: string,
    subjectId: string,
    durationMinutes: number,
    confidence: 1 | 2 | 3 | 4 | 5,
  ): StudyEntry => {
    seq += 1;
    return {
      id: `demo-entry-${seq}`,
      date: addDays(todayStr, dayOffset),
      startTime,
      endTime,
      subjectId,
      durationMinutes,
      confidence,
      createdAt: baseNow - (20 - seq) * 60_000,
    };
  };

  return [
    // Last 7 calendar days (offsets 0 through -6) — Total = 420 mins = 7.0 hours
    make(0, minutesToTime24(bioStart), minutesToTime24(bioEnd), 'subj-biology', 30, 4),
    make(0, minutesToTime24(mathStart), minutesToTime24(mathEnd), 'subj-math', 60, 4),
    make(-1, '16:00', '16:30', 'subj-math', 30, 5),
    make(-1, '17:00', '17:45', 'subj-physics', 45, 2),
    make(-2, '18:00', '18:45', 'subj-literature', 45, 5),
    make(-3, '16:30', '17:00', 'subj-physics', 30, 2),
    make(-4, '15:00', '15:45', 'subj-chemistry', 45, 3), // Most recent Chemistry = 4 days ago!
    make(-4, '16:30', '17:00', 'subj-biology', 30, 4),
    make(-5, '19:00', '20:00', 'subj-math', 60, 4),
    make(-6, '17:30', '18:15', 'subj-literature', 45, 4),

    // Older history (outside last 7 days)
    make(-8, '16:00', '16:45', 'subj-physics', 45, 3),
    make(-9, '15:30', '16:45', 'subj-math', 75, 4),
    make(-10, '18:00', '19:00', 'subj-chemistry', 60, 3),
    make(-11, '17:00', '18:00', 'subj-literature', 60, 5),
    make(-12, '16:00', '17:00', 'subj-math', 60, 5),
    make(-13, '15:00', '15:45', 'subj-chemistry', 45, 3),
  ];
}

export function createDemoExam(): { name: string; dateTime: string } {
  const target = new Date();
  target.setDate(target.getDate() + 18);
  target.setHours(9, 0, 0, 0);
  return {
    name: 'Midterm Assessment Week',
    dateTime: formatLocalDateTimeInput(target),
  };
}

export function createDemoState(todayStr: string = getTodayLocal()): StudySprintState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    subjects: createDemoSubjects(todayStr),
    entries: createDemoEntries(todayStr),
    weeklyTargetHours: 10,
    profile: createDefaultProfile(),
    appearance: createDefaultAppearance(),
    exam: createDemoExam(),
    isDemoData: true,
  };
}

export function createEmptyState(
  existing?: Partial<Pick<StudySprintState, 'profile' | 'appearance' | 'weeklyTargetHours' | 'exam'>>,
  todayStr: string = getTodayLocal(),
): StudySprintState {
  return {
    version: CURRENT_SCHEMA_VERSION,
    subjects: createDemoSubjects(todayStr).slice(0, 5),
    entries: [],
    weeklyTargetHours: existing?.weeklyTargetHours ?? 10,
    profile: existing?.profile ?? createDefaultProfile(),
    appearance: existing?.appearance ?? createDefaultAppearance(),
    exam: existing?.exam ?? null,
    isDemoData: false,
  };
}

function isValidStoredState(raw: unknown): raw is StudySprintState {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  return (
    Array.isArray(obj.subjects) &&
    Array.isArray(obj.entries) &&
    typeof obj.weeklyTargetHours === 'number' &&
    typeof obj.profile === 'object' &&
    obj.profile !== null &&
    typeof obj.appearance === 'object' &&
    obj.appearance !== null
  );
}

export function loadState(): StudySprintState {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      const initial = createDemoState();
      saveState(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(serialized);
    if (!isValidStoredState(parsed)) {
      const initial = createDemoState();
      saveState(initial);
      return initial;
    }
    // Gentle colour palette harmonization for previously saved bright hexes
    const harmonizedSubjects = parsed.subjects.map((s) => ({
      ...s,
      color: LEGACY_COLOR_MAP[s.color.toUpperCase()] ?? s.color,
    }));

    // Gentle migration / defaults if optional fields missing
    return {
      version: CURRENT_SCHEMA_VERSION,
      subjects: harmonizedSubjects,
      entries: parsed.entries,
      weeklyTargetHours:
        Number.isFinite(parsed.weeklyTargetHours) && parsed.weeklyTargetHours > 0
          ? parsed.weeklyTargetHours
          : 10,
      profile: {
        ...createDefaultProfile(),
        ...parsed.profile,
      },
      appearance: {
        ...createDefaultAppearance(),
        ...parsed.appearance,
      },
      exam: parsed.exam ?? null,
      isDemoData: Boolean(parsed.isDemoData),
    };
  } catch {
    return createDemoState();
  }
}

export function saveState(state: StudySprintState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
