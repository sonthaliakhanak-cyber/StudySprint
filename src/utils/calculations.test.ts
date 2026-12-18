import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAiCoachRecommendations,
  calculateAnalytics,
  calculateSevenDayStackedData,
  calculateStreakAndBadges,
  calculateSubjectConfidenceRankings,
  calculateSubjectInactivityAlerts,
  calculateWeeklyGoalAlert,
  calculateWeeklyProgress,
  filterAndSortEntries,
  findOverlappingEntry,
  sortEntriesNewestFirst,
  validateEntryInput,
} from './calculations';
import { addDays, calculateDurationMinutes, diffFullCalendarDays, getLast7Days, isValidDateString } from './dateUtils';
import { createDemoState } from './storage';
import type { StudyEntry, Subject } from '../types/study';

const TODAY = '2026-12-18';

test('date utilities handle local dates safely without UTC shifts', () => {
  assert.equal(isValidDateString('2026-12-18'), true);
  assert.equal(isValidDateString('2026-02-30'), false);
  assert.equal(isValidDateString('2026-13-01'), false);
  assert.equal(addDays('2026-12-18', -3), '2026-12-15');
  assert.equal(diffFullCalendarDays('2026-12-18', '2026-12-15'), 3);
  assert.equal(calculateDurationMinutes('16:00', '17:30'), 90);
  assert.equal(calculateDurationMinutes('17:30', '16:00'), -90);
  const last7 = getLast7Days(TODAY);
  assert.equal(last7.length, 7);
  assert.equal(last7[0], '2026-12-12');
  assert.equal(last7[6], TODAY);
});

test('validateEntryInput rejects blank, future, invalid date, negative duration, and future time today', () => {
  const active = new Set(['subj-math']);
  // Valid past date
  const validPast = validateEntryInput(
    { date: '2026-12-17', startTime: '16:00', endTime: '17:30', subjectId: 'subj-math', confidence: 4 },
    active,
    TODAY,
    12 * 60,
  );
  assert.equal(validPast.valid, true);
  assert.equal(validPast.durationMinutes, 90);

  // Blank fields
  const blank = validateEntryInput(
    { date: '', startTime: '', endTime: '', subjectId: '', confidence: null },
    active,
    TODAY,
    12 * 60,
  );
  assert.equal(blank.valid, false);
  assert.ok(blank.errors.date);
  assert.ok(blank.errors.startTime);
  assert.ok(blank.errors.endTime);
  assert.ok(blank.errors.subjectId);
  assert.ok(blank.errors.confidence);

  // Future date
  const future = validateEntryInput(
    { date: '2026-12-19', startTime: '10:00', endTime: '11:00', subjectId: 'subj-math', confidence: 3 },
    active,
    TODAY,
    12 * 60,
  );
  assert.equal(future.valid, false);
  assert.ok(future.errors.date);

  // Finish <= Start
  const badRange = validateEntryInput(
    { date: '2026-12-17', startTime: '15:00', endTime: '15:00', subjectId: 'subj-math', confidence: 3 },
    active,
    TODAY,
    12 * 60,
  );
  assert.equal(badRange.valid, false);
  assert.ok(badRange.errors.endTime);

  // Today ending in future
  const futureToday = validateEntryInput(
    { date: TODAY, startTime: '11:00', endTime: '13:00', subjectId: 'subj-math', confidence: 5 },
    active,
    TODAY,
    12 * 60,
  );
  assert.equal(futureToday.valid, false);
  assert.ok(futureToday.errors.endTime);
});

test('demo data triggers BOTH compulsory Smart Alerts accurately', () => {
  const state = createDemoState(TODAY);
  assert.equal(state.weeklyTargetHours, 10);

  const progress = calculateWeeklyProgress(state.entries, state.weeklyTargetHours, TODAY);
  assert.equal(progress.weeklyMinutes, 420);
  assert.equal(progress.weeklyHours, 7);
  assert.equal(progress.remainingHours, 3);
  assert.equal(progress.achieved, false);

  const goalAlert = calculateWeeklyGoalAlert(progress.weeklyHours, state.weeklyTargetHours);
  assert.equal(goalAlert.achieved, false);
  assert.equal(goalAlert.message, "You're 3 hours short of this week's target.");

  const inactivityAlerts = calculateSubjectInactivityAlerts(state.subjects, state.entries, TODAY);
  const chemAlert = inactivityAlerts.find((a) => a.subjectId === 'subj-chemistry');
  assert.ok(chemAlert);
  assert.equal(chemAlert.type, 'inactive');
  assert.equal(chemAlert.daysSinceLastStudy, 4);
  assert.equal(chemAlert.message, "You haven't studied Chemistry for 4 days. Time to revise it!");

  const historyAlert = inactivityAlerts.find((a) => a.subjectId === 'subj-history');
  assert.ok(historyAlert);
  assert.equal(historyAlert.type, 'never_studied');
});

test('logging a session for inactive subject clears inactivity alert and updates weekly goal alert', () => {
  const state = createDemoState(TODAY);
  const newEntries: StudyEntry[] = [
    ...state.entries,
    {
      id: 'new-chem',
      date: TODAY,
      startTime: '08:00',
      endTime: '11:00',
      subjectId: 'subj-chemistry',
      durationMinutes: 180, // 3 hours -> hits 10h goal exactly!
      confidence: 4,
      createdAt: Date.now(),
    },
  ];

  const inactivityAlerts = calculateSubjectInactivityAlerts(state.subjects, newEntries, TODAY);
  assert.equal(inactivityAlerts.find((a) => a.subjectId === 'subj-chemistry'), undefined);

  const progress = calculateWeeklyProgress(newEntries, state.weeklyTargetHours, TODAY);
  assert.equal(progress.weeklyHours, 10);
  assert.equal(progress.cappedPercentage, 100);
  assert.equal(progress.remainingHours, 0);
  assert.equal(progress.achieved, true);

  const goalAlert = calculateWeeklyGoalAlert(progress.weeklyHours, state.weeklyTargetHours);
  assert.equal(goalAlert.achieved, true);
  assert.equal(goalAlert.message, "Congratulations! You've achieved your weekly study goal.");

  // Exceeding goal clamps fill at 100% and never shows negative remaining hours
  const exceeded = calculateWeeklyProgress(
    [...newEntries, { ...newEntries[0], id: 'extra', durationMinutes: 90 }],
    10,
    TODAY,
  );
  assert.equal(exceeded.cappedPercentage, 100);
  assert.equal(exceeded.remainingHours, 0);
  assert.equal(exceeded.exceededHours, 1.5);
});

test('archived subjects do not trigger inactivity alerts', () => {
  const subjects: Subject[] = [
    { id: 's1', name: 'Latin', color: '#64748B', archived: true, createdAt: '2026-11-01' },
    { id: 's2', name: 'Math', color: '#6366F1', archived: false, createdAt: '2026-11-01' },
  ];
  const entries: StudyEntry[] = [
    { id: 'e1', date: TODAY, startTime: '08:00', endTime: '09:00', subjectId: 's2', durationMinutes: 60, confidence: 4, createdAt: 1 },
  ];
  const alerts = calculateSubjectInactivityAlerts(subjects, entries, TODAY);
  assert.equal(alerts.length, 0);
});

test('confidence rankings handle ties and exclude subjects with no sessions', () => {
  const subjects: Subject[] = [
    { id: 'a', name: 'Alpha', color: '#111', archived: false, createdAt: '2026-11-01' },
    { id: 'b', name: 'Beta', color: '#222', archived: false, createdAt: '2026-11-01' },
    { id: 'c', name: 'Gamma', color: '#333', archived: false, createdAt: '2026-11-01' },
    { id: 'd', name: 'Delta', color: '#444', archived: false, createdAt: '2026-11-01' },
  ];
  const entries: StudyEntry[] = [
    { id: '1', date: TODAY, startTime: '08:00', endTime: '09:00', subjectId: 'a', durationMinutes: 60, confidence: 2, createdAt: 1 },
    { id: '2', date: TODAY, startTime: '09:00', endTime: '10:00', subjectId: 'b', durationMinutes: 60, confidence: 2, createdAt: 2 },
    { id: '3', date: TODAY, startTime: '10:00', endTime: '11:00', subjectId: 'c', durationMinutes: 60, confidence: 5, createdAt: 3 },
  ];
  const weakest = calculateSubjectConfidenceRankings(subjects, entries, 'asc');
  assert.equal(weakest.length, 3); // Delta excluded
  assert.equal(weakest[0].rank, 1);
  assert.equal(weakest[0].isTied, true);
  assert.equal(weakest[1].rank, 1);
  assert.equal(weakest[1].isTied, true);
  assert.equal(weakest[2].rank, 3);
  assert.equal(weakest[2].subjectName, 'Gamma');

  const strongest = calculateSubjectConfidenceRankings(subjects, entries, 'desc');
  assert.equal(strongest[0].subjectName, 'Gamma');
  assert.equal(strongest[1].rank, 2);
  assert.equal(strongest[2].rank, 2);
});

test('streak counts distinct calendar days and supports yesterday continuation', () => {
  // Multiple entries on same day count as 1 day
  const entries: StudyEntry[] = [
    { id: '1', date: '2026-12-17', startTime: '08:00', endTime: '09:00', subjectId: 'a', durationMinutes: 60, confidence: 4, createdAt: 1 },
    { id: '2', date: '2026-12-17', startTime: '10:00', endTime: '11:00', subjectId: 'b', durationMinutes: 60, confidence: 4, createdAt: 2 },
    { id: '3', date: '2026-12-16', startTime: '08:00', endTime: '09:00', subjectId: 'a', durationMinutes: 60, confidence: 4, createdAt: 3 },
    { id: '4', date: '2026-12-15', startTime: '08:00', endTime: '09:00', subjectId: 'a', durationMinutes: 60, confidence: 4, createdAt: 4 },
  ];
  const s1 = calculateStreakAndBadges(entries, TODAY);
  assert.equal(s1.studiedToday, false);
  assert.equal(s1.currentStreak, 3); // continues from yesterday!
  assert.equal(s1.longestStreak, 3);
  assert.equal(s1.badges.find((b) => b.days === 1)?.unlocked, true);
  assert.equal(s1.badges.find((b) => b.days === 3)?.unlocked, true);
  assert.equal(s1.badges.find((b) => b.days === 7)?.unlocked, false);

  // Gap of 2 days breaks current streak, preserves longest
  const broken = calculateStreakAndBadges(
    [{ id: '1', date: '2026-12-10', startTime: '08:00', endTime: '09:00', subjectId: 'a', durationMinutes: 60, confidence: 4, createdAt: 1 }],
    TODAY,
  );
  assert.equal(broken.currentStreak, 0);
  assert.equal(broken.longestStreak, 1);
});

test('seven-day stacked chart totals match weekly progress exactly', () => {
  const state = createDemoState(TODAY);
  const stacked = calculateSevenDayStackedData(state.subjects, state.entries, TODAY);
  const progress = calculateWeeklyProgress(state.entries, state.weeklyTargetHours, TODAY);
  assert.equal(stacked.rows.length, 7);
  assert.equal(stacked.totalMinutes, progress.weeklyMinutes);
});

test('filters combine subject, date range, and duration and sort newest first', () => {
  const state = createDemoState(TODAY);
  const sorted = sortEntriesNewestFirst(state.entries);
  assert.ok(sorted[0].date >= sorted[sorted.length - 1].date);

  const filtered = filterAndSortEntries(state.entries, state.subjects, {
    search: 'math',
    subjectId: 'subj-math',
    dateFrom: addDays(TODAY, -6),
    dateTo: TODAY,
    durationRange: 'medium', // 30-60 mins
  });
  assert.ok(filtered.length >= 2);
  for (const e of filtered) {
    assert.equal(e.subjectId, 'subj-math');
    assert.ok(e.durationMinutes >= 30 && e.durationMinutes <= 60);
  }
});

test('AI Coach recommendations reflect real data and return empty array when no entries exist', () => {
  const state = createDemoState(TODAY);
  const recs = calculateAiCoachRecommendations(state.subjects, state.entries, state.weeklyTargetHours, TODAY);
  assert.ok(recs.length >= 4);
  assert.ok(recs.some((r) => r.category === 'confidence' && r.suggestion.includes('Physics')));
  assert.ok(recs.some((r) => r.category === 'inactivity' && r.suggestion.includes('Chemistry')));
  assert.ok(recs.some((r) => r.category === 'goal' && r.suggestion.includes('3 hours short')));

  const emptyRecs = calculateAiCoachRecommendations(state.subjects, [], 10, TODAY);
  assert.equal(emptyRecs.length, 0);
});

test('analytics computes active days, totals, and averages accurately', () => {
  const state = createDemoState(TODAY);
  const summary = calculateAnalytics(state.entries, state.subjects, '7d', TODAY);
  assert.equal(summary.totalMinutes, 420);
  assert.equal(summary.activeStudyDays, 7);
  assert.equal(summary.consistencyPercent, 100);
  assert.equal(summary.dailyActivity.length, 7);
  assert.equal(summary.dailyActivity.filter((d) => d.sessionCount > 0).length, 7);
  assert.ok(summary.subjectDistribution.length >= 4);

  const summary14 = calculateAnalytics(state.entries, state.subjects, '14d', TODAY);
  assert.equal(summary14.dailyActivity.length, 14);
  assert.equal(summary14.totalDaysInWindow, 14);
  assert.equal(summary14.activeStudyDays, summary14.dailyActivity.filter((d) => d.minutes > 0).length);

  const emptySummary = calculateAnalytics([], state.subjects, '14d', TODAY);
  assert.equal(emptySummary.totalSessions, 0);
  assert.equal(emptySummary.activeStudyDays, 0);
  assert.equal(emptySummary.dailyActivity.length, 14);
});

test('validateEntryInput prevents overlapping sessions on same date and allows back-to-back or edit of self', () => {
  const active = new Set(['subj-physics', 'subj-math']);
  const nameMap = new Map([
    ['subj-physics', 'Physics'],
    ['subj-math', 'Mathematics'],
  ]);
  const existing: StudyEntry[] = [
    {
      id: 'phys-1',
      date: '2026-12-17',
      startTime: '16:00',
      endTime: '17:30',
      subjectId: 'subj-physics',
      durationMinutes: 90,
      confidence: 3,
      createdAt: 1,
    },
  ];

  // Overlapping (Physics 4:00-5:30 PM vs Math 5:00-6:00 PM)
  assert.ok(findOverlappingEntry('2026-12-17', '17:00', '18:00', existing));
  const overlapRes = validateEntryInput(
    { date: '2026-12-17', startTime: '17:00', endTime: '18:00', subjectId: 'subj-math', confidence: 4 },
    active,
    TODAY,
    18 * 60,
    existing,
    undefined,
    nameMap,
  );
  assert.equal(overlapRes.valid, false);
  assert.ok(overlapRes.errors.general?.includes('Physics'));

  // Fully contained overlap
  assert.ok(findOverlappingEntry('2026-12-17', '16:15', '17:00', existing));

  // Back-to-back (5:30-6:30 PM) is allowed
  assert.equal(findOverlappingEntry('2026-12-17', '17:30', '18:30', existing), null);
  const backToBack = validateEntryInput(
    { date: '2026-12-17', startTime: '17:30', endTime: '18:30', subjectId: 'subj-math', confidence: 4 },
    active,
    TODAY,
    19 * 60,
    existing,
    undefined,
    nameMap,
  );
  assert.equal(backToBack.valid, true);
  assert.equal(backToBack.durationMinutes, 60);

  // Different date does not conflict
  assert.equal(findOverlappingEntry('2026-12-16', '16:00', '17:30', existing), null);

  // Editing self ignores own ID
  const editSelf = validateEntryInput(
    { date: '2026-12-17', startTime: '16:00', endTime: '17:30', subjectId: 'subj-physics', confidence: 4 },
    active,
    TODAY,
    19 * 60,
    existing,
    'phys-1',
    nameMap,
  );
  assert.equal(editSelf.valid, true);

  // Crossing midnight (23:30 -> 00:30) rejected
  const midnight = validateEntryInput(
    { date: '2026-12-17', startTime: '23:30', endTime: '00:30', subjectId: 'subj-math', confidence: 3 },
    active,
    TODAY,
    12 * 60,
    existing,
    undefined,
    nameMap,
  );
  assert.equal(midnight.valid, false);
  assert.ok(midnight.errors.endTime);
});
