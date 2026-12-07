import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyToJob,
  chooseRole,
  createJob,
  DEMO_FAILING_MOBILE,
  OTP_TTL_MS,
  requestOtp,
  saveFarmerProfile,
  saveLabourerProfile,
  signOut,
  verifyOtp,
  withdrawApplication,
} from './api';
import { emptyFilters, findNearbyJobs } from './discovery';
import { distanceKm } from './geo';
import { createInitialState, getState, replaceState, setClock } from './store';
import { addDays, formatDateRange, istToEpoch, todayIST } from './time';
import { emptyJobDraft, normaliseMobile, validateJob } from './validation';
import { nextPath } from '../routes';
import { PLACES } from './catalog';
import type { PlaceSelection } from './types';

// Fixed "now": 7 Dec 2026, 10:00 India time.
const NOW = istToEpoch('2026-12-07', '10:00');
let t = NOW;
const tumakuru = PLACES[0];
const tumakuruSel: PlaceSelection = { source: 'list', placeId: 'tumakuru', lat: tumakuru.lat, lng: tumakuru.lng, district: 'tumakuru' };

beforeEach(() => {
  t = NOW;
  setClock(() => t);
  replaceState(createInitialState(NOW));
});

function signUp(mobile: string, name = 'Test User') {
  const req = requestOtp('create', mobile, name);
  if (!req.ok) throw new Error(req.error);
  const res = verifyOtp(req.value.code);
  if (!res.ok) throw new Error(res.error);
  return res.value;
}

const farmerForm = {
  name: 'Ravi',
  location: tumakuruSel,
  district: 'Tumakuru',
  state: 'KA',
  farmSize: '',
  crops: ['ragi'],
};

const labourerForm = {
  name: 'Manju',
  location: tumakuruSel,
  district: 'Tumakuru',
  state: 'KA',
  skills: ['harvesting'],
  experience: '',
  wage: '',
  available: true,
};

const jobDraft = () => ({
  ...emptyJobDraft(),
  category: 'harvesting',
  crop: 'ragi',
  location: tumakuruSel,
  workers: '2',
  wage: '500',
  workDate: addDays(todayIST(NOW), 2),
  startTime: '08:00',
  durationDays: '3',
});

describe('time (India time)', () => {
  it('converts IST wall time to epoch and back to a date', () => {
    expect(new Date(istToEpoch('2026-12-07', '00:30')).toISOString()).toBe('2026-12-06T19:00:00.000Z');
    expect(todayIST(Date.parse('2026-12-06T19:00:00Z'))).toBe('2026-12-07');
  });
  it('formats a date range for a multi-day job', () => {
    expect(formatDateRange('2026-08-01', 20, 'en')).toBe('1–20 Aug 2026');
  });
});

describe('mobile number input', () => {
  it('accepts common formats', () => {
    expect(normaliseMobile('+91 98765 43210')).toBe('9876543210');
    expect(normaliseMobile('098765-43210')).toBe('9876543210');
  });
});

describe('OTP authentication (FR-01)', () => {
  it('rejects invalid numbers and unknown sign-ins', () => {
    expect(requestOtp('create', '12345', 'A B')).toMatchObject({ ok: false, error: 'mobile' });
    expect(requestOtp('create', '9876543210', 'A')).toMatchObject({ ok: false, error: 'name' });
    expect(requestOtp('signIn', '9876543210')).toMatchObject({ ok: false, error: 'notRegistered' });
  });

  it('simulates SMS delivery failure for the demo trigger number', () => {
    expect(requestOtp('create', DEMO_FAILING_MOBILE, 'Test')).toMatchObject({ ok: false, error: 'delivery' });
  });

  it('counts down attempts, then locks', () => {
    requestOtp('create', '9876543210', 'Ravi');
    expect(verifyOtp('000000')).toMatchObject({ ok: false, error: 'wrong', detail: 4 });
    for (let i = 0; i < 3; i++) verifyOtp('000000');
    expect(verifyOtp('000000')).toMatchObject({ ok: false, error: 'locked' });
    expect(verifyOtp(getState().otp!.code)).toMatchObject({ ok: false, error: 'locked' });
  });

  it('expires codes after 5 minutes', () => {
    const req = requestOtp('create', '9876543210', 'Ravi');
    t = NOW + OTP_TTL_MS + 1;
    expect(verifyOtp(req.ok ? req.value.code : '')).toMatchObject({ ok: false, error: 'expired' });
  });

  it('rate-limits resends by reusing the pending code', () => {
    const a = requestOtp('create', '9876543210', 'Ravi');
    const b = requestOtp('create', '9876543210', 'Ravi');
    expect(a.ok && b.ok && a.value.code === b.value.code).toBe(true);
  });

  it('signs an existing user back in without creating a duplicate account', () => {
    const user = signUp('9876543210', 'Ravi');
    signOut();
    const req = requestOtp('signIn', '9876543210');
    const res = verifyOtp(req.ok ? req.value.code : '');
    expect(res.ok && res.value.id).toBe(user.id);
    expect(Object.values(getState().users).filter((u) => !u.demo)).toHaveLength(1);
  });
});

describe('onboarding resume (FR-01)', () => {
  it('routes to the next unfinished step', () => {
    signUp('9876543210');
    expect(nextPath(getState())).toBe('/role');
    chooseRole('farmer');
    expect(nextPath(getState())).toBe('/setup/farmer');
    expect(saveFarmerProfile(farmerForm).ok).toBe(true);
    expect(nextPath(getState())).toBe('/farmer');
    chooseRole('labourer');
    expect(nextPath(getState())).toBe('/setup/labourer');
  });
});

describe('job validation (FR-03)', () => {
  it('requires positive workers and wage and a consistent schedule', () => {
    const { errors } = validateJob({ ...jobDraft(), workers: '0', wage: '-5', durationDays: '0' }, NOW);
    expect(errors).toMatchObject({ workers: 'post.err.workers', wage: 'post.err.wage', durationDays: 'post.err.duration' });
  });
  it('rejects past dates and starts less than an hour away', () => {
    expect(validateJob({ ...jobDraft(), workDate: '2026-12-06' }, NOW).errors.workDate).toBe('post.err.datePast');
    expect(validateJob({ ...jobDraft(), workDate: '2026-12-07', startTime: '10:30' }, NOW).errors.startTime).toBe(
      'post.err.tooSoon',
    );
  });
  it('allows non-crop work', () => {
    expect(validateJob({ ...jobDraft(), crop: '' }, NOW).input?.crop).toBeNull();
  });
});

describe('discovery (FR-04)', () => {
  it('returns open jobs within 15 km, nearest first', () => {
    const results = findNearbyJobs(getState().jobs, tumakuru, emptyFilters, NOW);
    expect(results.length).toBeGreaterThan(0);
    results.forEach((r) => expect(r.km).toBeLessThanOrEqual(15));
    const kms = results.map((r) => r.km);
    expect([...kms].sort((a, b) => a - b)).toEqual(kms);
    // Demo jobs at Gubbi (~17.6 km) and Hebbur (~26 km) are excluded.
    expect(results.some((r) => r.job.location.placeId === 'gubbi')).toBe(false);
  });

  it('filters by crop, work type and minimum daily wage', () => {
    const jobs = getState().jobs;
    expect(findNearbyJobs(jobs, tumakuru, { ...emptyFilters, category: 'weeding' }, NOW).map((r) => r.job.crop)).toEqual([
      'groundnut',
    ]);
    expect(findNearbyJobs(jobs, tumakuru, { ...emptyFilters, crop: 'none' }, NOW).every((r) => r.job.crop === null)).toBe(true);
    const rich = findNearbyJobs(jobs, tumakuru, { ...emptyFilters, minWage: '500' }, NOW);
    expect(rich.every((r) => r.job.wageUnit === 'day' && r.job.wage >= 500)).toBe(true);
  });

  it('measures straight-line distance', () => {
    expect(distanceKm(tumakuru, PLACES.find((p) => p.id === 'gubbi')!)).toBeGreaterThan(15);
  });
});

describe('applications (FR-05)', () => {
  function setupFarmerJob() {
    signUp('9876543210', 'Ravi');
    chooseRole('farmer');
    saveFarmerProfile(farmerForm);
    const job = createJob(jobDraft());
    if (!job.ok) throw new Error(job.error);
    return job.value;
  }

  it('blocks applying to your own job', () => {
    const job = setupFarmerJob();
    chooseRole('labourer');
    saveLabourerProfile(labourerForm);
    expect(applyToJob(job.id)).toMatchObject({ ok: false, error: 'ownJob' });
  });

  it('allows one active application per job and re-applying after withdrawal', () => {
    const job = setupFarmerJob();
    signOut();
    signUp('9123456780', 'Manju');
    chooseRole('labourer');
    saveLabourerProfile(labourerForm);
    const first = applyToJob(job.id);
    expect(first.ok).toBe(true);
    expect(applyToJob(job.id)).toMatchObject({ ok: false, error: 'duplicate' });
    expect(getState().applications).toHaveLength(1);
    expect(withdrawApplication(first.ok ? first.value.id : '').ok).toBe(true);
    expect(applyToJob(job.id).ok).toBe(true);
  });

  it('requires a labourer profile and closes one hour before the start', () => {
    const job = setupFarmerJob();
    signOut();
    signUp('9123456780', 'Manju');
    expect(applyToJob(job.id)).toMatchObject({ ok: false, error: 'noProfile' });
    chooseRole('labourer');
    saveLabourerProfile(labourerForm);
    t = istToEpoch(job.workDate, job.startTime) - 3600_000; // exactly the cutoff
    expect(applyToJob(job.id)).toMatchObject({ ok: false, error: 'notOpen' });
  });
});
