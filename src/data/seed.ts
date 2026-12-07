import type { Job, User, WageUnit } from './types';
import { addDays, istToEpoch, todayIST } from './time';

/**
 * DEMO DATA. Fictional farmers and job listings so the browse flow has content
 * on a fresh device. Every record is flagged `demo: true` and labelled in the UI.
 */
interface DemoJobSpec {
  key: string;
  farmer: string;
  crop: string | null;
  category: string;
  placeId: string;
  lat: number;
  lng: number;
  workers: number;
  wage: number;
  wageUnit: WageUnit;
  startInDays: number;
  startTime: string;
  durationDays: number;
  notes: string;
  postedHoursAgo: number;
}

const SPECS: DemoJobSpec[] = [
  { key: 'j1', farmer: 'Rajesh Kumar', crop: 'ragi', category: 'harvesting', placeId: 'kyathasandra', lat: 13.3185, lng: 77.1395, workers: 8, wage: 500, wageUnit: 'day', startInDays: 2, startTime: '07:00', durationDays: 5, notes: 'Bring a sickle. Drinking water provided.', postedHoursAgo: 5 },
  { key: 'j2', farmer: 'Suresh Patil', crop: 'groundnut', category: 'weeding', placeId: 'oorukere', lat: 13.3772, lng: 77.0615, workers: 12, wage: 450, wageUnit: 'day', startInDays: 3, startTime: '07:30', durationDays: 10, notes: '', postedHoursAgo: 20 },
  { key: 'j3', farmer: 'Lakshmamma', crop: 'arecanut', category: 'post_harvest', placeId: 'tumakuru', lat: 13.3555, lng: 77.0902, workers: 4, wage: 550, wageUnit: 'day', startInDays: 1, startTime: '08:00', durationDays: 3, notes: 'Peeling and drying. Lunch provided.', postedHoursAgo: 2 },
  { key: 'j4', farmer: 'Shivakumar', crop: null, category: 'land_prep', placeId: 'tumakuru', lat: 13.322, lng: 77.0785, workers: 2, wage: 120, wageUnit: 'hour', startInDays: 4, startTime: '06:30', durationDays: 2, notes: 'Clearing stones and bunding.', postedHoursAgo: 30 },
  { key: 'j5', farmer: 'Mahesh Gowda', crop: 'vegetables', category: 'transplanting', placeId: 'bellavi', lat: 13.456, lng: 77.19, workers: 5, wage: 400, wageUnit: 'day', startInDays: 4, startTime: '07:00', durationDays: 3, notes: '', postedHoursAgo: 8 },
  { key: 'j6', farmer: 'Nagaraju', crop: 'rice', category: 'transplanting', placeId: 'gubbi', lat: 13.3123, lng: 76.941, workers: 15, wage: 3000, wageUnit: 'acre', startInDays: 6, startTime: '06:00', durationDays: 4, notes: '', postedHoursAgo: 48 },
  { key: 'j7', farmer: 'Venkatesh Reddy', crop: 'maize', category: 'spraying', placeId: 'hebbur', lat: 13.105, lng: 77.035, workers: 3, wage: 600, wageUnit: 'day', startInDays: 5, startTime: '07:00', durationDays: 1, notes: 'Sprayer provided.', postedHoursAgo: 12 },
];

export const demoUserId = (key: string) => `demo-farmer-${key}`;

export function buildDemoData(now: number): { users: Record<string, User>; jobs: Job[] } {
  const users: Record<string, User> = {};
  const today = todayIST(now);
  const jobs = SPECS.map((s): Job => {
    const farmerId = demoUserId(s.key);
    users[farmerId] = {
      id: farmerId,
      mobile: '',
      name: s.farmer,
      language: 'kn',
      createdAt: now,
      demo: true,
    };
    const publishedAt = now - s.postedHoursAgo * 3600_000;
    return {
      id: `demo-job-${s.key}`,
      farmerId,
      farmerName: s.farmer,
      crop: s.crop,
      category: s.category,
      location: { source: 'list', placeId: s.placeId, lat: s.lat, lng: s.lng, district: 'tumakuru' },
      workers: s.workers,
      wage: s.wage,
      wageUnit: s.wageUnit,
      workDate: addDays(today, s.startInDays),
      startTime: s.startTime,
      durationDays: s.durationDays,
      notes: s.notes,
      status: 'open',
      createdAt: publishedAt,
      publishedAt,
      demo: true,
    };
  });
  return { users, jobs };
}

/** Move stale demo jobs forward so the demo keeps working on later days. Real jobs are never changed. */
export function refreshDemoJobs(jobs: Job[], now: number): Job[] {
  const fresh = buildDemoData(now).jobs;
  return jobs.map((job) => {
    if (!job.demo) return job;
    const cutoff = istToEpoch(job.workDate, job.startTime) - 3600_000;
    if (now < cutoff) return job;
    const replacement = fresh.find((f) => f.id === job.id);
    return replacement ? { ...job, workDate: replacement.workDate, publishedAt: replacement.publishedAt } : job;
  });
}
