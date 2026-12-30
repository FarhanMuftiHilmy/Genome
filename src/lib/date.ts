import type { Activity } from '../types';

export function padZero(value: number): string {
  return String(value).padStart(2, '0');
}

export function toDateTimeLocalValue(date: Date): string {
  const year = date.getFullYear();
  const month = padZero(date.getMonth() + 1);
  const day = padZero(date.getDate());
  const hours = padZero(date.getHours());
  const minutes = padZero(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function fromDateTimeLocalValue(value: string): Date {
  if (!value) return new Date(NaN);
  const parsed = new Date(value);
  return parsed;
}

export function getDateKey(date: Date): string {
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`;
}

export function formatDateHeading(date: Date): string {
  const today = new Date();
  const todayKey = getDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = getDateKey(yesterday);
  const key = getDateKey(date);

  const formatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  }).format(date);

  if (key === todayKey) {
    return `Today · ${formatted}`;
  }
  if (key === yesterdayKey) {
    return `Yesterday · ${formatted}`;
  }
  return formatted;
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export interface ActivityDateGroup {
  dateKey: string;
  heading: string;
  activities: Activity[];
}

export function groupActivitiesByDate(activities: Activity[]): ActivityDateGroup[] {
  const groups = new Map<string, ActivityDateGroup>();

  for (const activity of activities) {
    const key = getDateKey(activity.activity_date);
    const existing = groups.get(key);
    if (existing) {
      existing.activities.push(activity);
    } else {
      groups.set(key, {
        dateKey: key,
        heading: formatDateHeading(activity.activity_date),
        activities: [activity],
      });
    }
  }

  return Array.from(groups.values());
}
