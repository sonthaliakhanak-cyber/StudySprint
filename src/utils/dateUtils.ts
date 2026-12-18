/**
 * Safe local calendar date and time utilities.
 * Never constructs dates via new Date("YYYY-MM-DD") to avoid UTC timezone shifts.
 */

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getTodayLocal(): string {
  return formatLocalDate(new Date());
}

export function getNowMinutesLocal(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }
  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) {
    return null;
  }
  if (m < 1 || m > 12 || d < 1 || d > 31) {
    return null;
  }
  const dt = new Date(y, m - 1, d, 12, 0, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  return dt;
}

export function isValidDateString(dateStr: string): boolean {
  return parseLocalDate(dateStr) !== null;
}

export function addDays(dateStr: string, delta: number): string {
  const dt = parseLocalDate(dateStr);
  if (!dt) return dateStr;
  dt.setDate(dt.getDate() + delta);
  return formatLocalDate(dt);
}

/**
 * Full local calendar day difference: (laterDate - earlierDate).
 * Positive when laterDate is after earlierDate.
 */
export function diffFullCalendarDays(laterDateStr: string, earlierDateStr: string): number {
  const later = parseLocalDate(laterDateStr);
  const earlier = parseLocalDate(earlierDateStr);
  if (!later || !earlier) return 0;
  const utcLater = Date.UTC(later.getFullYear(), later.getMonth(), later.getDate());
  const utcEarlier = Date.UTC(earlier.getFullYear(), earlier.getMonth(), earlier.getDate());
  return Math.round((utcLater - utcEarlier) / 86_400_000);
}

export function isFutureDate(dateStr: string, todayStr: string = getTodayLocal()): boolean {
  if (!isValidDateString(dateStr)) return false;
  return diffFullCalendarDays(dateStr, todayStr) > 0;
}

/**
 * Returns the 7 local calendar dates ending with today (inclusive), ordered oldest -> newest.
 */
export function getLast7Days(todayStr: string = getTodayLocal()): string[] {
  const days: string[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    days.push(addDays(todayStr, -offset));
  }
  return days;
}

export function timeToMinutes(timeStr: string): number | null {
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return null;
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isInteger(h) || !Number.isInteger(m)) return null;
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export function minutesToTime24(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  return `${pad2(Math.floor(clamped / 60))}:${pad2(clamped % 60)}`;
}

export function calculateDurationMinutes(startTime: string, endTime: string): number | null {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  if (start === null || end === null) return null;
  return end - start;
}

export function formatTime12h(timeStr: string): string {
  const mins = timeToMinutes(timeStr);
  if (mins === null) return timeStr;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${pad2(m)} ${suffix}`;
}

export function formatDurationCompact(minutes: number): string {
  if (minutes <= 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatHoursValue(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '0';
  const rounded = Math.round(hours * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatDateReadable(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  if (!dt) return dateStr;
  return dt.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateShort(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  if (!dt) return dateStr;
  return dt.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatWeekdayShort(dateStr: string): string {
  const dt = parseLocalDate(dateStr);
  if (!dt) return dateStr;
  return dt.toLocaleDateString(undefined, { weekday: 'short' });
}

export function formatDashboardHeaderDate(dateStr: string = getTodayLocal()): string {
  const dt = parseLocalDate(dateStr);
  if (!dt) return dateStr;
  return dt.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getDayOfYearIndex(dateStr: string = getTodayLocal()): number {
  const dt = parseLocalDate(dateStr);
  if (!dt) return 0;
  const start = Date.UTC(dt.getFullYear(), 0, 1);
  const current = Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate());
  return Math.floor((current - start) / 86_400_000);
}

export function getMonthLabel(year: number, monthIndex: number): string {
  const dt = new Date(year, monthIndex, 1, 12, 0, 0, 0);
  return dt.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function getDaysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0, 12, 0, 0, 0).getDate();
}

export function getFirstWeekdayOfMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex, 1, 12, 0, 0, 0).getDay();
}

export function formatLocalDateTimeInput(date: Date): string {
  return `${formatLocalDate(date)}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function parseLocalDateTimeInput(value: string): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return null;
  const [datePart, timePart] = value.split('T');
  const dt = parseLocalDate(datePart);
  const mins = timeToMinutes(timePart.slice(0, 5));
  if (!dt || mins === null) return null;
  dt.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return dt;
}

export function calculateExamCountdown(dateTimeStr: string, nowMs: number = Date.now()) {
  const target = parseLocalDateTimeInput(dateTimeStr);
  if (!target) {
    return { valid: false, passed: false, days: 0, hours: 0, minutes: 0, targetDate: null };
  }
  const diffMs = target.getTime() - nowMs;
  if (diffMs <= 0) {
    return { valid: true, passed: true, days: 0, hours: 0, minutes: 0, targetDate: target };
  }
  const totalMinutes = Math.floor(diffMs / 60_000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  return { valid: true, passed: false, days, hours, minutes, targetDate: target };
}
