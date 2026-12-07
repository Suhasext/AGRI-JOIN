import type { MessageKey } from '../i18n/en';
import type { JobDraft, JobInput, PlaceSelection } from './types';
import { findCategory, findCrop, findState, WORK_CATEGORIES } from './catalog';
import { istToEpoch, todayIST } from './time';

export type FieldErrors<F extends string> = Partial<Record<F, MessageKey>>;

export const MOBILE_RE = /^[6-9]\d{9}$/;

/** Strip spaces, dashes and a leading +91 / 0 so users can paste numbers in common formats. */
export function normaliseMobile(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export const cleanName = (raw: string) => raw.replace(/\s+/g, ' ').trim();

const parseNum = (raw: string): number | null => {
  const t = raw.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
};

export interface FarmerForm {
  name: string;
  location: PlaceSelection | null;
  district: string;
  state: string;
  farmSize: string;
  crops: string[];
}

export function validateFarmer(f: FarmerForm) {
  const errors: FieldErrors<keyof FarmerForm> = {};
  if (cleanName(f.name).length < 2) errors.name = 'profile.err.name';
  if (!f.location) errors.location = 'profile.err.location';
  if (cleanName(f.district).length < 2) errors.district = 'profile.err.district';
  if (!findState(f.state)) errors.state = 'profile.err.state';
  const size = parseNum(f.farmSize);
  if (size !== null && !(size > 0 && size < 100000)) errors.farmSize = 'profile.err.farmSize';
  if (f.crops.length === 0 || f.crops.some((c) => !findCrop(c))) errors.crops = 'profile.err.crops';
  return { errors, farmSizeAcres: size === null || Number.isNaN(size) ? null : size };
}

export interface LabourerForm {
  name: string;
  location: PlaceSelection | null;
  district: string;
  state: string;
  skills: string[];
  experience: string;
  wage: string;
  available: boolean;
}

export function validateLabourer(f: LabourerForm) {
  const errors: FieldErrors<keyof LabourerForm> = {};
  if (cleanName(f.name).length < 2) errors.name = 'profile.err.name';
  if (!f.location) errors.location = 'profile.err.location';
  if (cleanName(f.district).length < 2) errors.district = 'profile.err.district';
  if (!findState(f.state)) errors.state = 'profile.err.state';
  if (f.skills.length === 0 || f.skills.some((s) => !findCategory(s))) errors.skills = 'profile.err.skills';
  const exp = parseNum(f.experience);
  if (exp !== null && !(Number.isInteger(exp) && exp >= 0 && exp <= 60)) errors.experience = 'profile.err.experience';
  const wage = parseNum(f.wage);
  if (wage !== null && !(wage > 0 && wage <= 100000)) errors.wage = 'profile.err.wage';
  return {
    errors,
    experienceYears: exp === null || Number.isNaN(exp) ? null : exp,
    expectedWage: wage === null || Number.isNaN(wage) ? null : wage,
  };
}

export const emptyJobDraft = (): JobDraft => ({
  crop: '',
  category: '',
  location: null,
  workers: '',
  wage: '',
  wageUnit: 'day',
  workDate: '',
  startTime: '07:00',
  durationDays: '1',
  notes: '',
});

export type JobField = keyof JobDraft;

/** Validates a job form. The same checks run again inside api.createJob before saving. */
export function validateJob(d: JobDraft, now: number): { errors: FieldErrors<JobField>; input?: JobInput } {
  const errors: FieldErrors<JobField> = {};
  if (!WORK_CATEGORIES.some((c) => c.id === d.category)) errors.category = 'post.err.category';
  if (!d.location) errors.location = 'post.err.location';

  const workers = parseNum(d.workers);
  if (workers === null || !Number.isInteger(workers) || workers < 1 || workers > 200) errors.workers = 'post.err.workers';

  const wage = parseNum(d.wage);
  if (wage === null || !(wage > 0 && wage <= 100000)) errors.wage = 'post.err.wage';

  const duration = parseNum(d.durationDays);
  if (duration === null || !Number.isInteger(duration) || duration < 1 || duration > 60)
    errors.durationDays = 'post.err.duration';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.workDate)) errors.workDate = 'post.err.date';
  else if (d.workDate < todayIST(now)) errors.workDate = 'post.err.datePast';

  if (!/^\d{2}:\d{2}$/.test(d.startTime)) errors.startTime = 'post.err.time';
  else if (!errors.workDate && istToEpoch(d.workDate, d.startTime) - now < 3600_000) errors.startTime = 'post.err.tooSoon';

  if (Object.keys(errors).length > 0) return { errors };
  return {
    errors,
    input: {
      crop: d.crop && findCrop(d.crop) ? d.crop : null,
      category: d.category,
      location: d.location!,
      workers: workers!,
      wage: wage!,
      wageUnit: d.wageUnit,
      workDate: d.workDate,
      startTime: d.startTime,
      durationDays: duration!,
      notes: d.notes.trim().slice(0, 500),
    },
  };
}
