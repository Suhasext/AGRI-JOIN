import type { Lang } from './types';

/** India Standard Time is UTC+05:30 all year (no daylight saving). */
export const IST_OFFSET_MS = 330 * 60 * 1000;
export const IST_ZONE = 'Asia/Kolkata';

const locale = (lang: Lang) => (lang === 'kn' ? 'kn-IN' : 'en-IN');

/** Today's date in India as YYYY-MM-DD. */
export function todayIST(now: number = Date.now()): string {
  return new Date(now + IST_OFFSET_MS).toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Epoch ms for a date and HH:mm wall-clock time in India. */
export function istToEpoch(isoDate: string, time: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return Date.UTC(y, m - 1, d, hh, mm) - IST_OFFSET_MS;
}

const dateFmt = (lang: Lang) =>
  new Intl.DateTimeFormat(locale(lang), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const isoToUtcDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

export function formatDate(iso: string, lang: Lang): string {
  return dateFmt(lang).format(isoToUtcDate(iso));
}

/** "1–20 Aug 2026" style range for a start date and duration in days. */
export function formatDateRange(startIso: string, durationDays: number, lang: Lang): string {
  const start = isoToUtcDate(startIso);
  if (durationDays <= 1) return dateFmt(lang).format(start);
  const end = isoToUtcDate(addDays(startIso, durationDays - 1));
  return dateFmt(lang).formatRange(start, end);
}

export function formatTime(time: string, lang: Lang): string {
  const [hh, mm] = time.split(':').map(Number);
  return new Intl.DateTimeFormat(locale(lang), { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2000, 0, 1, hh, mm)),
  );
}

/** Format an epoch timestamp as a time of day in India. */
export function formatEpochTime(epoch: number, lang: Lang): string {
  return new Intl.DateTimeFormat(locale(lang), { hour: 'numeric', minute: '2-digit', timeZone: IST_ZONE }).format(
    new Date(epoch),
  );
}

export function formatEpochDate(epoch: number, lang: Lang): string {
  return new Intl.DateTimeFormat(locale(lang), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: IST_ZONE,
  }).format(new Date(epoch));
}

export function formatNumber(n: number, lang: Lang): string {
  return new Intl.NumberFormat(locale(lang)).format(n);
}
