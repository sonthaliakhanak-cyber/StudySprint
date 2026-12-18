import {
  BADGE_MILESTONES,
  type CoachRecommendation,
  type EntryFilters,
  type EntryFormInput,
  type SevenDayRow,
  type SevenDaySubjectTotal,
  type StreakData,
  type StudyEntry,
  type Subject,
  type SubjectConfidenceRanking,
  type SubjectInactivityAlert,
  type WeeklyGoalAlert,
  type WeeklyProgressData,
} from '../types/study';
import {
  addDays,
  calculateDurationMinutes,
  diffFullCalendarDays,
  formatDateShort,
  formatHoursValue,
  formatTime12h,
  formatWeekdayShort,
  getLast7Days,
  getNowMinutesLocal,
  getTodayLocal,
  isFutureDate,
  isValidDateString,
  parseLocalDate,
  timeToMinutes,
} from './dateUtils';

export interface EntryValidationResult {
  valid: boolean;
  errors: Partial<Record<'date' | 'startTime' | 'endTime' | 'subjectId' | 'confidence' | 'general', string>>;
  durationMinutes: number | null;
  overlappingEntry?: StudyEntry | null;
}

export function findOverlappingEntry(
  date: string,
  startTime: string,
  endTime: string,
  existingEntries: StudyEntry[],
  excludeEntryId?: string,
): StudyEntry | null {
  if (!isValidDateString(date)) return null;
  const startM = timeToMinutes(startTime);
  const endM = timeToMinutes(endTime);
  if (startM === null || endM === null || endM <= startM) return null;

  for (const entry of existingEntries) {
    if (excludeEntryId && entry.id === excludeEntryId) continue;
    if (entry.date !== date) continue;
    const existingStart = timeToMinutes(entry.startTime);
    const existingEnd = timeToMinutes(entry.endTime);
    if (existingStart === null || existingEnd === null || existingEnd <= existingStart) continue;
    // Half-open interval [start, end) allows back-to-back sessions (e.g., 4:00-5:00 and 5:00-6:00)
    if (startM < existingEnd && endM > existingStart) {
      return entry;
    }
  }

  return null;
}

export function validateEntryInput(
  input: EntryFormInput,
  validSubjectIds: Set<string>,
  todayStr: string = getTodayLocal(),
  nowMinutes: number = getNowMinutesLocal(),
  existingEntries: StudyEntry[] = [],
  excludeEntryId?: string,
  subjectNameById?: Map<string, string>,
): EntryValidationResult {
  const errors: EntryValidationResult['errors'] = {};

  if (!input.date || !input.date.trim()) {
    errors.date = 'Please select a study date.';
  } else if (!isValidDateString(input.date)) {
    errors.date = 'Please enter a valid calendar date.';
  } else if (isFutureDate(input.date, todayStr)) {
    errors.date = 'Study date cannot be in the future.';
  }

  if (!input.startTime || !input.startTime.trim()) {
    errors.startTime = 'Please enter a starting time.';
  } else if (timeToMinutes(input.startTime) === null) {
    errors.startTime = 'Starting time must be a valid time.';
  }

  if (!input.endTime || !input.endTime.trim()) {
    errors.endTime = 'Please enter a finishing time.';
  } else if (timeToMinutes(input.endTime) === null) {
    errors.endTime = 'Finishing time must be a valid time.';
  }

  let durationMinutes: number | null = null;
  if (!errors.startTime && !errors.endTime) {
    const startM = timeToMinutes(input.startTime)!;
    const endM = timeToMinutes(input.endTime)!;
    const diff = endM - startM;
    if (diff <= 0) {
      errors.endTime = 'Finishing time must be later than starting time (same calendar day).';
    } else {
      durationMinutes = Math.round(diff);
      if (!errors.date && input.date === todayStr && endM > nowMinutes) {
        errors.endTime = 'For today, finishing time cannot be in the future.';
      }
    }
  }

  if (!input.subjectId || !input.subjectId.trim()) {
    errors.subjectId = 'Please select a subject.';
  } else if (!validSubjectIds.has(input.subjectId)) {
    errors.subjectId = 'Please choose an active subject.';
  }

  if (
    input.confidence === null ||
    input.confidence === undefined ||
    !Number.isInteger(input.confidence) ||
    input.confidence < 1 ||
    input.confidence > 5
  ) {
    errors.confidence = 'Please choose a confidence rating from 1 to 5.';
  }

  let overlappingEntry: StudyEntry | null = null;
  if (!errors.date && !errors.startTime && !errors.endTime && existingEntries.length > 0) {
    overlappingEntry = findOverlappingEntry(
      input.date,
      input.startTime,
      input.endTime,
      existingEntries,
      excludeEntryId,
    );
    if (overlappingEntry) {
      const conflictSubject = subjectNameById?.get(overlappingEntry.subjectId) ?? 'another session';
      const rangeLabel = `${formatTime12h(overlappingEntry.startTime)}–${formatTime12h(overlappingEntry.endTime)}`;
      errors.general = `This session overlaps with ${conflictSubject} (${rangeLabel}) on this date. Please adjust the starting or finishing time.`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    durationMinutes: durationMinutes && durationMinutes > 0 ? durationMinutes : null,
    overlappingEntry,
  };
}

export function sortEntriesNewestFirst(entries: StudyEntry[]): StudyEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    if (a.startTime !== b.startTime) return a.startTime < b.startTime ? 1 : -1;
    if (a.endTime !== b.endTime) return a.endTime < b.endTime ? 1 : -1;
    return (b.createdAt ?? 0) - (a.createdAt ?? 0);
  });
}

export function getEntriesInLast7Days(
  entries: StudyEntry[],
  todayStr: string = getTodayLocal(),
): StudyEntry[] {
  const dateSet = new Set(getLast7Days(todayStr));
  return entries.filter((entry) => dateSet.has(entry.date) && entry.durationMinutes > 0);
}

export function calculateWeeklyProgress(
  entries: StudyEntry[],
  weeklyTargetHours: number,
  todayStr: string = getTodayLocal(),
): WeeklyProgressData {
  const safeTarget = Number.isFinite(weeklyTargetHours) && weeklyTargetHours > 0 ? weeklyTargetHours : 10;
  const recent = getEntriesInLast7Days(entries, todayStr);
  const weeklyMinutes = recent.reduce((sum, e) => sum + e.durationMinutes, 0);
  const weeklyHours = weeklyMinutes / 60;
  const rawPercentage = (weeklyHours / safeTarget) * 100;
  const cappedPercentage = Math.min(100, Math.max(0, rawPercentage));
  const remainingHours = Math.max(0, safeTarget - weeklyHours);
  const exceededHours = Math.max(0, weeklyHours - safeTarget);

  return {
    weeklyMinutes,
    weeklyHours,
    weeklyTargetHours: safeTarget,
    rawPercentage,
    cappedPercentage,
    remainingHours,
    exceededHours,
    achieved: weeklyHours >= safeTarget - 1e-9,
  };
}

export function calculateSubjectInactivityAlerts(
  subjects: Subject[],
  entries: StudyEntry[],
  todayStr: string = getTodayLocal(),
): SubjectInactivityAlert[] {
  const latestBySubject = new Map<string, string>();
  for (const entry of entries) {
    if (entry.durationMinutes <= 0 || !isValidDateString(entry.date)) continue;
    const existing = latestBySubject.get(entry.subjectId);
    if (!existing || entry.date > existing) {
      latestBySubject.set(entry.subjectId, entry.date);
    }
  }

  const alerts: SubjectInactivityAlert[] = [];
  const activeSubjects = subjects.filter((s) => !s.archived);

  for (const subject of activeSubjects) {
    const lastDate = latestBySubject.get(subject.id);
    if (!lastDate) {
      alerts.push({
        subjectId: subject.id,
        subjectName: subject.name,
        subjectColor: subject.color,
        type: 'never_studied',
        daysSinceLastStudy: null,
        lastStudyDate: null,
        message: `You haven't logged any study sessions for ${subject.name} yet.`,
      });
      continue;
    }

    const daysDiff = diffFullCalendarDays(todayStr, lastDate);
    if (daysDiff >= 3) {
      alerts.push({
        subjectId: subject.id,
        subjectName: subject.name,
        subjectColor: subject.color,
        type: 'inactive',
        daysSinceLastStudy: daysDiff,
        lastStudyDate: lastDate,
        message: `You haven't studied ${subject.name} for ${daysDiff} days. Time to revise it!`,
      });
    }
  }

  // Sort inactive subjects with longest gap first, then never-studied alphabetically
  return alerts.sort((a, b) => {
    if (a.type === 'inactive' && b.type === 'never_studied') return -1;
    if (a.type === 'never_studied' && b.type === 'inactive') return 1;
    if (a.type === 'inactive' && b.type === 'inactive') {
      return (b.daysSinceLastStudy ?? 0) - (a.daysSinceLastStudy ?? 0);
    }
    return a.subjectName.localeCompare(b.subjectName);
  });
}

export function calculateWeeklyGoalAlert(
  weeklyHours: number,
  weeklyTargetHours: number,
): WeeklyGoalAlert {
  const safeTarget = Number.isFinite(weeklyTargetHours) && weeklyTargetHours > 0 ? weeklyTargetHours : 10;
  const remaining = Math.max(0, safeTarget - weeklyHours);
  const achieved = weeklyHours >= safeTarget - 1e-9;

  const formattedRemaining = formatHoursValue(remaining);
  const hourWord = remaining === 1 || formattedRemaining === '1' ? 'hour' : 'hours';

  return {
    achieved,
    weeklyHours,
    weeklyTargetHours: safeTarget,
    remainingHours: remaining,
    message: achieved
      ? "Congratulations! You've achieved your weekly study goal."
      : `You're ${formattedRemaining} ${hourWord} short of this week's target.`,
  };
}

export function calculateSevenDayStackedData(
  subjects: Subject[],
  entries: StudyEntry[],
  todayStr: string = getTodayLocal(),
): {
  rows: SevenDayRow[];
  activeSeriesSubjects: Subject[];
  subjectTotals: SevenDaySubjectTotal[];
  totalMinutes: number;
} {
  const days = getLast7Days(todayStr);
  const daySet = new Set(days);
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const minutesByDaySubject = new Map<string, Map<string, number>>();
  const totalBySubject = new Map<string, number>();

  for (const d of days) {
    minutesByDaySubject.set(d, new Map());
  }

  let totalMinutes = 0;
  for (const entry of entries) {
    if (!daySet.has(entry.date) || entry.durationMinutes <= 0) continue;
    const dayBucket = minutesByDaySubject.get(entry.date)!;
    dayBucket.set(entry.subjectId, (dayBucket.get(entry.subjectId) ?? 0) + entry.durationMinutes);
    totalBySubject.set(entry.subjectId, (totalBySubject.get(entry.subjectId) ?? 0) + entry.durationMinutes);
    totalMinutes += entry.durationMinutes;
  }

  const activeSeriesSubjects = subjects.filter((s) => (totalBySubject.get(s.id) ?? 0) > 0);

  const rows: SevenDayRow[] = days.map((date) => {
    const bucket = minutesByDaySubject.get(date)!;
    let dayMinutes = 0;
    const row: SevenDayRow = {
      date,
      shortLabel: date === todayStr ? 'Today' : formatDateShort(date),
      dayName: formatWeekdayShort(date),
      totalHours: 0,
    };
    for (const s of activeSeriesSubjects) {
      const mins = bucket.get(s.id) ?? 0;
      dayMinutes += mins;
      row[s.id] = Math.round((mins / 60) * 100) / 100;
    }
    row.totalHours = Math.round((dayMinutes / 60) * 100) / 100;
    return row;
  });

  const subjectTotals: SevenDaySubjectTotal[] = activeSeriesSubjects
    .map((s) => {
      const mins = totalBySubject.get(s.id) ?? 0;
      const subject = subjectMap.get(s.id) ?? s;
      return {
        subjectId: subject.id,
        subjectName: subject.name,
        subjectColor: subject.color,
        totalMinutes: mins,
        totalHours: mins / 60,
      };
    })
    .sort((a, b) => b.totalMinutes - a.totalMinutes);

  return { rows, activeSeriesSubjects, subjectTotals, totalMinutes };
}

export function calculateSubjectConfidenceRankings(
  subjects: Subject[],
  entries: StudyEntry[],
  order: 'asc' | 'desc',
): SubjectConfidenceRanking[] {
  const stats = new Map<string, { sum: number; count: number; minutes: number }>();

  for (const entry of entries) {
    if (
      typeof entry.confidence !== 'number' ||
      entry.confidence < 1 ||
      entry.confidence > 5 ||
      entry.durationMinutes <= 0
    ) {
      continue;
    }
    const existing = stats.get(entry.subjectId) ?? { sum: 0, count: 0, minutes: 0 };
    existing.sum += entry.confidence;
    existing.count += 1;
    existing.minutes += entry.durationMinutes;
    stats.set(entry.subjectId, existing);
  }

  const list: Omit<SubjectConfidenceRanking, 'rank' | 'isTied'>[] = [];
  for (const subject of subjects) {
    const s = stats.get(subject.id);
    if (!s || s.count === 0) continue;
    list.push({
      subjectId: subject.id,
      subjectName: subject.name,
      subjectColor: subject.color,
      archived: subject.archived,
      averageConfidence: s.sum / s.count,
      sessionCount: s.count,
      totalMinutes: s.minutes,
    });
  }

  list.sort((a, b) => {
    const diff = order === 'asc'
      ? a.averageConfidence - b.averageConfidence
      : b.averageConfidence - a.averageConfidence;
    if (Math.abs(diff) > 1e-9) return diff;
    return a.subjectName.localeCompare(b.subjectName);
  });

  // Standard competition ranking (1, 1, 3) with explicit tie flags
  const roundedKey = (val: number) => Math.round(val * 100);
  const countByKey = new Map<number, number>();
  for (const item of list) {
    const key = roundedKey(item.averageConfidence);
    countByKey.set(key, (countByKey.get(key) ?? 0) + 1);
  }

  let currentRank = 1;
  return list.map((item, idx) => {
    const key = roundedKey(item.averageConfidence);
    if (idx > 0 && roundedKey(list[idx - 1].averageConfidence) !== key) {
      currentRank = idx + 1;
    }
    return {
      ...item,
      rank: currentRank,
      isTied: (countByKey.get(key) ?? 0) > 1,
    };
  });
}

export function calculateStreakAndBadges(
  entries: StudyEntry[],
  todayStr: string = getTodayLocal(),
): StreakData {
  const uniqueDates = new Set<string>();
  for (const entry of entries) {
    if (entry.durationMinutes > 0 && isValidDateString(entry.date) && !isFutureDate(entry.date, todayStr)) {
      uniqueDates.add(entry.date);
    }
  }

  const sortedAsc = Array.from(uniqueDates).sort();
  let longestStreak = 0;
  let running = 0;

  for (let i = 0; i < sortedAsc.length; i += 1) {
    if (i === 0) {
      running = 1;
    } else {
      const gap = diffFullCalendarDays(sortedAsc[i], sortedAsc[i - 1]);
      running = gap === 1 ? running + 1 : 1;
    }
    if (running > longestStreak) longestStreak = running;
  }

  const studiedToday = uniqueDates.has(todayStr);
  const yesterdayStr = addDays(todayStr, -1);
  let currentStreak = 0;

  let cursor: string | null = studiedToday
    ? todayStr
    : uniqueDates.has(yesterdayStr)
      ? yesterdayStr
      : null;

  while (cursor && uniqueDates.has(cursor)) {
    currentStreak += 1;
    cursor = addDays(cursor, -1);
  }

  const badges = BADGE_MILESTONES.map((milestone) => ({
    ...milestone,
    unlocked: longestStreak >= milestone.days,
    progressDays: Math.min(milestone.days, Math.max(currentStreak, longestStreak)),
  }));

  return {
    currentStreak,
    longestStreak,
    studiedToday,
    activeDateCount: uniqueDates.size,
    badges,
  };
}

export function calculateAiCoachRecommendations(
  subjects: Subject[],
  entries: StudyEntry[],
  weeklyTargetHours: number,
  todayStr: string = getTodayLocal(),
): CoachRecommendation[] {
  const validEntries = entries.filter((e) => e.durationMinutes > 0 && isValidDateString(e.date));
  if (validEntries.length === 0) {
    return [];
  }

  const recommendations: CoachRecommendation[] = [];
  const activeSubjects = subjects.filter((s) => !s.archived);
  const rankings = calculateSubjectConfidenceRankings(activeSubjects, validEntries, 'asc');

  // 1. Lowest average confidence subject
  if (rankings.length > 0) {
    const lowest = rankings[0];
    const tiedNames = rankings
      .filter((r) => Math.abs(r.averageConfidence - lowest.averageConfidence) < 0.05)
      .map((r) => r.subjectName);

    if (lowest.averageConfidence < 3.8) {
      recommendations.push({
        id: `conf-${lowest.subjectId}`,
        category: 'confidence',
        priority: lowest.averageConfidence <= 2.5 ? 'high' : 'medium',
        title: `Focus revision on ${tiedNames.length > 1 ? tiedNames.join(' and ') : lowest.subjectName}`,
        suggestion:
          tiedNames.length > 1
            ? `${tiedNames.join(' and ')} share your lowest average confidence of ${lowest.averageConfidence.toFixed(1)}/5. Consider dedicating your next focused session to practice questions in one of them.`
            : `${lowest.subjectName} has your lowest average confidence of ${lowest.averageConfidence.toFixed(1)}/5. Consider making your next revision session focused on ${lowest.subjectName}.`,
        evidence: `Calculated across ${lowest.sessionCount} logged ${lowest.sessionCount === 1 ? 'session' : 'sessions'} for ${lowest.subjectName} (${lowest.averageConfidence.toFixed(1)}/5 average).`,
        relatedSubjectId: lowest.subjectId,
      });
    } else {
      recommendations.push({
        id: `conf-positive`,
        category: 'confidence',
        priority: 'positive',
        title: 'Strong confidence across your subjects',
        suggestion: `Your lowest-rated active subject is ${lowest.subjectName} at ${lowest.averageConfidence.toFixed(1)}/5. Maintain steady review to keep recall sharp.`,
        evidence: `Based on ${rankings.length} active ${rankings.length === 1 ? 'subject' : 'subjects'} with confidence ratings.`,
        relatedSubjectId: lowest.subjectId,
      });
    }
  }

  // 2. Subject inactivity (>= 3 days or never studied)
  const inactivityAlerts = calculateSubjectInactivityAlerts(subjects, validEntries, todayStr);
  const longestInactive = inactivityAlerts.find((a) => a.type === 'inactive');
  if (longestInactive) {
    recommendations.push({
      id: `inactive-${longestInactive.subjectId}`,
      category: 'inactivity',
      priority: (longestInactive.daysSinceLastStudy ?? 0) >= 5 ? 'high' : 'medium',
      title: `Revisit ${longestInactive.subjectName}`,
      suggestion: `You haven't studied ${longestInactive.subjectName} for ${longestInactive.daysSinceLastStudy} days. A short 25-minute review can refresh key concepts before too much time passes.`,
      evidence: `Most recent ${longestInactive.subjectName} entry was logged on ${longestInactive.lastStudyDate} (${longestInactive.daysSinceLastStudy} full days ago).`,
      relatedSubjectId: longestInactive.subjectId,
    });
  } else {
    const neverStudied = inactivityAlerts.find((a) => a.type === 'never_studied');
    if (neverStudied) {
      recommendations.push({
        id: `never-${neverStudied.subjectId}`,
        category: 'inactivity',
        priority: 'medium',
        title: `Start with a brief ${neverStudied.subjectName} session`,
        suggestion: `${neverStudied.subjectName} has no logged study sessions yet. Adding a short starter session will bring it into your weekly tracking.`,
        evidence: `0 recorded sessions found for active subject ${neverStudied.subjectName}.`,
        relatedSubjectId: neverStudied.subjectId,
      });
    }
  }

  // 3. Least study time balance in last 7 days
  const recent7 = getEntriesInLast7Days(validEntries, todayStr);
  if (activeSubjects.length >= 2 && recent7.length > 0) {
    const minutesBySubject = activeSubjects.map((s) => ({
      subject: s,
      minutes: recent7
        .filter((e) => e.subjectId === s.id)
        .reduce((sum, e) => sum + e.durationMinutes, 0),
    }));
    minutesBySubject.sort((a, b) => a.minutes - b.minutes);
    const least = minutesBySubject[0];
    const most = minutesBySubject[minutesBySubject.length - 1];

    if (most.minutes >= 60 && most.minutes - least.minutes >= 45) {
      recommendations.push({
        id: `balance-${least.subject.id}`,
        category: 'balance',
        priority: 'medium',
        title: `Balance time between ${least.subject.name} and ${most.subject.name}`,
        suggestion: `You have spent considerably less time on ${least.subject.name} than on ${most.subject.name} this week. Consider shifting one session toward ${least.subject.name}.`,
        evidence: `Last 7 days: ${least.subject.name} has ${formatHoursValue(least.minutes / 60)}h (${least.minutes}m) compared with ${formatHoursValue(most.minutes / 60)}h (${most.minutes}m) on ${most.subject.name}.`,
        relatedSubjectId: least.subject.id,
      });
    }
  }

  // 4. Weekly goal progress
  const progress = calculateWeeklyProgress(validEntries, weeklyTargetHours, todayStr);
  if (progress.achieved) {
    recommendations.push({
      id: 'goal-met',
      category: 'goal',
      priority: 'positive',
      title: 'Weekly target achieved',
      suggestion: `You have completed ${formatHoursValue(progress.weeklyHours)} hours against your ${formatHoursValue(progress.weeklyTargetHours)}-hour goal. Focus any extra time on light review or rest.`,
      evidence: `${progress.weeklyMinutes} minutes logged across the last 7 calendar days including today.`,
    });
  } else {
    const recommendedPerDay = Math.ceil((progress.remainingHours * 60) / 3);
    recommendations.push({
      id: 'goal-gap',
      category: 'goal',
      priority: progress.cappedPercentage < 50 ? 'high' : 'medium',
      title: 'Pace your remaining weekly target',
      suggestion: `You are ${formatHoursValue(progress.remainingHours)} hours short of your ${formatHoursValue(progress.weeklyTargetHours)}-hour target. Breaking it into three ${recommendedPerDay}-minute sessions keeps the workload manageable.`,
      evidence: `${formatHoursValue(progress.weeklyHours)} / ${formatHoursValue(progress.weeklyTargetHours)} hours (${Math.round(progress.cappedPercentage)}%) completed over the last 7 days.`,
    });
  }

  // 5. General consistency
  const last7Dates = new Set(recent7.map((e) => e.date));
  const activeDaysLast7 = last7Dates.size;
  const streak = calculateStreakAndBadges(validEntries, todayStr);

  if (activeDaysLast7 >= 5) {
    recommendations.push({
      id: 'consistency-strong',
      category: 'consistency',
      priority: 'positive',
      title: 'Consistent daily rhythm',
      suggestion: `You studied on ${activeDaysLast7} of the last 7 days and hold a ${streak.currentStreak}-day streak. Regular shorter sessions outperform last-minute cramming.`,
      evidence: `${activeDaysLast7} distinct study dates recorded in the past 7 calendar days.`,
    });
  } else {
    recommendations.push({
      id: 'consistency-build',
      category: 'consistency',
      priority: 'medium',
      title: 'Build smaller, steadier study days',
      suggestion: `You logged study sessions on ${activeDaysLast7} of the last 7 days. Aiming for even one 25-minute Pomodoro on quieter days will lift consistency.`,
      evidence: `${activeDaysLast7} distinct study dates in the last 7 days; current streak is ${streak.currentStreak} ${streak.currentStreak === 1 ? 'day' : 'days'}.`,
    });
  }

  return recommendations;
}

export function filterAndSortEntries(
  entries: StudyEntry[],
  subjects: Subject[],
  filters: EntryFilters,
): StudyEntry[] {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));
  const query = filters.search.trim().toLowerCase();

  const filtered = entries.filter((entry) => {
    const subject = subjectMap.get(entry.subjectId);
    const subjectName = subject?.name.toLowerCase() ?? '';

    if (filters.subjectId && entry.subjectId !== filters.subjectId) {
      return false;
    }

    if (query) {
      const matchesSubject = subjectName.includes(query);
      const matchesDate = entry.date.includes(query);
      const matchesDuration = String(entry.durationMinutes).includes(query);
      if (!matchesSubject && !matchesDate && !matchesDuration) {
        return false;
      }
    }

    if (filters.dateFrom && isValidDateString(filters.dateFrom) && entry.date < filters.dateFrom) {
      return false;
    }

    if (filters.dateTo && isValidDateString(filters.dateTo) && entry.date > filters.dateTo) {
      return false;
    }

    if (filters.durationRange === 'short' && entry.durationMinutes >= 30) {
      return false;
    }
    if (
      filters.durationRange === 'medium' &&
      (entry.durationMinutes < 30 || entry.durationMinutes > 60)
    ) {
      return false;
    }
    if (filters.durationRange === 'long' && entry.durationMinutes <= 60) {
      return false;
    }

    return true;
  });

  return sortEntriesNewestFirst(filtered);
}

export interface AnalyticsPeriodSummary {
  periodLabel: string;
  totalMinutes: number;
  totalHours: number;
  totalSessions: number;
  averageSessionMinutes: number;
  activeStudyDays: number;
  totalDaysInWindow: number;
  consistencyPercent: number;
  subjectDistribution: Array<{
    subjectId: string;
    name: string;
    color: string;
    minutes: number;
    hours: number;
    percentage: number;
    sessions: number;
  }>;
  confidenceBySubject: Array<{
    subjectId: string;
    name: string;
    color: string;
    avgConfidence: number;
    sessions: number;
  }>;
  dailyTrend: Array<{
    date: string;
    label: string;
    hours: number;
    minutes: number;
  }>;
  weeklyTrend: Array<{
    weekLabel: string;
    startDate: string;
    hours: number;
    minutes: number;
  }>;
  dailyActivity: Array<{
    date: string;
    label: string;
    weekday: string;
    minutes: number;
    sessionCount: number;
    heatLevel: 0 | 1 | 2 | 3 | 4;
    isToday: boolean;
  }>;
  dailyActivityWindowDays: number;
  dailyActivityTruncated: boolean;
}

export function calculateAnalytics(
  entries: StudyEntry[],
  subjects: Subject[],
  period: '7d' | '14d' | '30d' | 'all',
  todayStr: string = getTodayLocal(),
): AnalyticsPeriodSummary {
  const validEntries = entries.filter((e) => e.durationMinutes > 0 && isValidDateString(e.date));
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  let windowStart: string;
  let windowDays: number;
  let periodLabel: string;

  if (period === '7d') {
    windowDays = 7;
    windowStart = addDays(todayStr, -6);
    periodLabel = 'Last 7 days';
  } else if (period === '14d') {
    windowDays = 14;
    windowStart = addDays(todayStr, -13);
    periodLabel = 'Last 14 days';
  } else if (period === '30d') {
    windowDays = 30;
    windowStart = addDays(todayStr, -29);
    periodLabel = 'Last 30 days';
  } else {
    periodLabel = 'All time';
    if (validEntries.length === 0) {
      windowDays = 7;
      windowStart = addDays(todayStr, -6);
    } else {
      const earliest = validEntries.reduce((min, e) => (e.date < min ? e.date : min), todayStr);
      const diff = diffFullCalendarDays(todayStr, earliest) + 1;
      windowDays = Math.max(7, diff);
      windowStart = earliest;
    }
  }

  const scopedEntries =
    period === 'all'
      ? validEntries
      : validEntries.filter((e) => e.date >= windowStart && e.date <= todayStr);

  const totalMinutes = scopedEntries.reduce((sum, e) => sum + e.durationMinutes, 0);
  const totalSessions = scopedEntries.length;
  const averageSessionMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  const activeDates = new Set(scopedEntries.map((e) => e.date));
  const activeStudyDays = activeDates.size;
  const consistencyPercent = Math.min(100, Math.round((activeStudyDays / windowDays) * 100));

  // Subject distribution
  const bySubject = new Map<string, { minutes: number; sessions: number; confSum: number; confCount: number }>();
  for (const entry of scopedEntries) {
    const cur = bySubject.get(entry.subjectId) ?? { minutes: 0, sessions: 0, confSum: 0, confCount: 0 };
    cur.minutes += entry.durationMinutes;
    cur.sessions += 1;
    if (entry.confidence >= 1 && entry.confidence <= 5) {
      cur.confSum += entry.confidence;
      cur.confCount += 1;
    }
    bySubject.set(entry.subjectId, cur);
  }

  const subjectDistribution = Array.from(bySubject.entries())
    .map(([subjectId, data]) => {
      const subj = subjectMap.get(subjectId);
      return {
        subjectId,
        name: subj?.name ?? 'Unknown',
        color: subj?.color ?? '#64748B',
        minutes: data.minutes,
        hours: Math.round((data.minutes / 60) * 100) / 100,
        percentage: totalMinutes > 0 ? Math.round((data.minutes / totalMinutes) * 100) : 0,
        sessions: data.sessions,
      };
    })
    .sort((a, b) => b.minutes - a.minutes);

  const confidenceBySubject = Array.from(bySubject.entries())
    .filter(([, data]) => data.confCount > 0)
    .map(([subjectId, data]) => {
      const subj = subjectMap.get(subjectId);
      return {
        subjectId,
        name: subj?.name ?? 'Unknown',
        color: subj?.color ?? '#64748B',
        avgConfidence: Math.round((data.confSum / data.confCount) * 10) / 10,
        sessions: data.confCount,
      };
    })
    .sort((a, b) => b.avgConfidence - a.avgConfidence);

  // Daily trend
  const dailyMap = new Map<string, number>();
  for (const e of scopedEntries) {
    dailyMap.set(e.date, (dailyMap.get(e.date) ?? 0) + e.durationMinutes);
  }
  const dailyCount = Math.min(windowDays, 60);
  const dailyStart = addDays(todayStr, -(dailyCount - 1));
  const dailyTrend: AnalyticsPeriodSummary['dailyTrend'] = [];
  for (let i = 0; i < dailyCount; i += 1) {
    const d = addDays(dailyStart, i);
    const mins = dailyMap.get(d) ?? 0;
    dailyTrend.push({
      date: d,
      label: formatDateShort(d),
      minutes: mins,
      hours: Math.round((mins / 60) * 100) / 100,
    });
  }

  // Weekly trend (grouped in 7-day rolling blocks ending today)
  const numWeeks = period === '7d' ? 4 : period === '14d' ? 4 : Math.max(4, Math.min(8, Math.ceil(windowDays / 7)));
  const weeklyTrend: AnalyticsPeriodSummary['weeklyTrend'] = [];
  for (let w = numWeeks - 1; w >= 0; w -= 1) {
    const end = addDays(todayStr, -w * 7);
    const start = addDays(end, -6);
    const mins = validEntries
      .filter((e) => e.date >= start && e.date <= end)
      .reduce((sum, e) => sum + e.durationMinutes, 0);
    weeklyTrend.push({
      weekLabel: w === 0 ? 'This wk' : formatDateShort(start),
      startDate: start,
      minutes: mins,
      hours: Math.round((mins / 60) * 100) / 100,
    });
  }

  // Daily activity calendar overview matching the selected period (capped visually at 119 days for very long All Time histories)
  const sessionCountMap = new Map<string, number>();
  for (const e of scopedEntries) {
    sessionCountMap.set(e.date, (sessionCountMap.get(e.date) ?? 0) + 1);
  }
  const MAX_ACTIVITY_CELLS = 119;
  const dailyActivityTruncated = windowDays > MAX_ACTIVITY_CELLS;
  const activityCount = Math.min(windowDays, MAX_ACTIVITY_CELLS);
  const activityStart = addDays(todayStr, -(activityCount - 1));
  const dailyActivity: AnalyticsPeriodSummary['dailyActivity'] = [];
  for (let i = 0; i < activityCount; i += 1) {
    const d = addDays(activityStart, i);
    const mins = dailyMap.get(d) ?? 0;
    const count = sessionCountMap.get(d) ?? 0;
    let heatLevel: 0 | 1 | 2 | 3 | 4 = 0;
    if (mins > 0 && mins < 45) heatLevel = 1;
    else if (mins >= 45 && mins < 90) heatLevel = 2;
    else if (mins >= 90 && mins < 150) heatLevel = 3;
    else if (mins >= 150) heatLevel = 4;
    dailyActivity.push({
      date: d,
      label: formatDateShort(d),
      weekday: formatWeekdayShort(d),
      minutes: mins,
      sessionCount: count,
      heatLevel,
      isToday: d === todayStr,
    });
  }

  return {
    periodLabel,
    totalMinutes,
    totalHours: totalMinutes / 60,
    totalSessions,
    averageSessionMinutes,
    activeStudyDays,
    totalDaysInWindow: windowDays,
    consistencyPercent,
    subjectDistribution,
    confidenceBySubject,
    dailyTrend,
    weeklyTrend,
    dailyActivity,
    dailyActivityWindowDays: activityCount,
    dailyActivityTruncated,
  };
}

export interface CalendarDayCell {
  date: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  totalMinutes: number;
  totalHours: number;
  sessionCount: number;
  heatLevel: 0 | 1 | 2 | 3 | 4;
}

export function calculateCalendarMonth(
  year: number,
  monthIndex: number,
  entries: StudyEntry[],
  todayStr: string = getTodayLocal(),
): CalendarDayCell[] {
  const minutesByDate = new Map<string, number>();
  const countByDate = new Map<string, number>();

  for (const e of entries) {
    if (e.durationMinutes <= 0) continue;
    minutesByDate.set(e.date, (minutesByDate.get(e.date) ?? 0) + e.durationMinutes);
    countByDate.set(e.date, (countByDate.get(e.date) ?? 0) + 1);
  }

  const firstWeekday = new Date(year, monthIndex, 1, 12, 0, 0, 0).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0, 12, 0, 0, 0).getDate();
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const dt = new Date(year, monthIndex, i - firstWeekday + 1, 12, 0, 0, 0);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    const inCurrentMonth = dt.getMonth() === monthIndex && dt.getFullYear() === year;
    const totalMinutes = minutesByDate.get(dateStr) ?? 0;
    const sessionCount = countByDate.get(dateStr) ?? 0;

    let heatLevel: 0 | 1 | 2 | 3 | 4 = 0;
    if (totalMinutes > 0 && totalMinutes < 45) heatLevel = 1;
    else if (totalMinutes >= 45 && totalMinutes < 90) heatLevel = 2;
    else if (totalMinutes >= 90 && totalMinutes < 150) heatLevel = 3;
    else if (totalMinutes >= 150) heatLevel = 4;

    cells.push({
      date: dateStr,
      dayNumber: dt.getDate(),
      inCurrentMonth,
      isToday: dateStr === todayStr,
      totalMinutes,
      totalHours: totalMinutes / 60,
      sessionCount,
      heatLevel,
    });
  }

  return cells;
}

export function getSuggestedDurationForPomodoro(
  activeSeconds: number,
  todayStr: string = getTodayLocal(),
  nowMinutes: number = getNowMinutesLocal(),
): { date: string; startTime: string; endTime: string; durationMinutes: number } {
  const durationMinutes = Math.max(1, Math.round(activeSeconds / 60));
  const safeEndMinutes = Math.max(durationMinutes, nowMinutes);
  const clampedEnd = Math.min(23 * 60 + 59, safeEndMinutes);
  const clampedStart = Math.max(0, clampedEnd - durationMinutes);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: todayStr,
    startTime: `${pad(Math.floor(clampedStart / 60))}:${pad(clampedStart % 60)}`,
    endTime: `${pad(Math.floor(clampedEnd / 60))}:${pad(clampedEnd % 60)}`,
    durationMinutes: clampedEnd - clampedStart,
  };
}

export function createEntryId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function isSameDayDurationValid(startTime: string, endTime: string): boolean {
  const d = calculateDurationMinutes(startTime, endTime);
  return d !== null && d > 0;
}

export function isValidLocalDateObject(dateStr: string): boolean {
  return parseLocalDate(dateStr) !== null;
}
