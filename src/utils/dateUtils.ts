import { DayOfWeek } from '../types/app';

export function getLocalDateStr(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return getLocalDateStr(dt);
}

export function getDayOfWeekName(date: Date = new Date()): DayOfWeek {
  const days: DayOfWeek[] = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  return days[date.getDay()];
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning, Raji';
  if (hour < 17) return 'Good afternoon, Raji';
  return 'Good evening, Raji';
}

export function formatDisplayDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getWeekDates(referenceDate: Date = new Date()): string[] {
  const current = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const day = current.getDay(); // 0=Sun, 1=Mon
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(current);
  monday.setDate(current.getDate() + diffToMonday);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return getLocalDateStr(d);
  });
}

export function getPreviousWeekDates(referenceDate: Date = new Date()): string[] {
  const thisWeek = getWeekDates(referenceDate);
  const firstDay = thisWeek[0];
  return Array.from({ length: 7 }, (_, i) => addDays(firstDay, i - 7));
}

export function isTaskOverdue(dueDate: string, dueTime: string, completed: boolean): boolean {
  if (completed || !dueDate) return false;
  const now = new Date();
  const todayStr = getLocalDateStr(now);
  if (dueDate < todayStr) return true;
  if (dueDate > todayStr) return false;
  if (!dueTime) return false;
  const [hh, mm] = dueTime.split(':').map(Number);
  const dueDt = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm);
  return now > dueDt;
}

export function isAssignmentOverdue(
  deadlineDate: string,
  deadlineTime: string,
  status: string
): boolean {
  if (status === 'Completed' || status === 'Submitted' || !deadlineDate) return false;
  return isTaskOverdue(deadlineDate, deadlineTime, false);
}

export function getBedtimeCountdown(
  preferredBedtime: string,
  windDownMinutes: number
): {
  hoursLeft: number;
  minutesLeft: number;
  isWindDownWindow: boolean;
  isPastBedtime: boolean;
  formatted: string;
} {
  const now = new Date();
  const [bh, bm] = preferredBedtime.split(':').map(Number);
  const bedtime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), bh, bm, 0);

  // If bedtime is e.g. 00:30 (after midnight) and now is 22:00
  if (bh < 6 && now.getHours() >= 12) {
    bedtime.setDate(bedtime.getDate() + 1);
  }

  const diffMs = bedtime.getTime() - now.getTime();
  const totalMins = Math.round(diffMs / 60000);

  if (totalMins <= 0) {
    // Check if it was very recently passed (within 3 hours) or if tomorrow's bedtime is next
    const minsPast = Math.abs(totalMins);
    if (minsPast <= 180) {
      return {
        hoursLeft: 0,
        minutesLeft: 0,
        isWindDownWindow: true,
        isPastBedtime: true,
        formatted: `${minsPast}m past bedtime`,
      };
    }
    const nextBedtime = new Date(bedtime);
    nextBedtime.setDate(nextBedtime.getDate() + 1);
    const nextTotalMins = Math.round((nextBedtime.getTime() - now.getTime()) / 60000);
    const h = Math.floor(nextTotalMins / 60);
    const m = nextTotalMins % 60;
    return {
      hoursLeft: h,
      minutesLeft: m,
      isWindDownWindow: false,
      isPastBedtime: false,
      formatted: `${h}h ${m}m`,
    };
  }

  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return {
    hoursLeft: h,
    minutesLeft: m,
    isWindDownWindow: totalMins <= windDownMinutes,
    isPastBedtime: false,
    formatted: `${h}h ${m}m`,
  };
}

export function formatMinutesToHours(minutes: number): string {
  if (minutes <= 0) return '0h 0m';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
