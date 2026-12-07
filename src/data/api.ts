import type {
  Application,
  AppState,
  FarmerProfile,
  Job,
  JobDraft,
  Lang,
  LabourerProfile,
  LifecycleEvent,
  OtpMode,
  OtpRequest,
  Role,
  User,
} from './types';
import { createInitialState, getState, now, replaceState, setState } from './store';
import {
  cleanName,
  MOBILE_RE,
  validateFarmer,
  validateJob,
  validateLabourer,
  type FarmerForm,
  type LabourerForm,
} from './validation';
import { istToEpoch } from './time';
import { clearAllDrafts } from './useDraft';

/**
 * SIMULATED BACKEND. These functions stand in for server endpoints and apply the same rules
 * a server must enforce (validation, ownership, duplicate prevention, cutoffs). They run in
 * the browser against localStorage, so they are NOT a security boundary.
 */

export type Result<T = void, E extends string = string> = { ok: true; value: T } | { ok: false; error: E; detail?: number };

const ok = <T,>(value: T): Result<T, never> => ({ ok: true, value });
const fail = <E extends string>(error: E, detail?: number): Result<never, E> => ({ ok: false, error, detail });

const uid = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

const event = (type: LifecycleEvent['type'], actorId: string, refId: string): LifecycleEvent => ({
  id: uid('evt'),
  at: now(),
  actorId,
  type,
  refId,
});

export const OTP_TTL_MS = 5 * 60_000;
export const OTP_RESEND_MS = 30_000;
export const OTP_ATTEMPTS = 5;
/** Demo trigger: requesting a code for this number simulates an SMS delivery failure. */
export const DEMO_FAILING_MOBILE = '9000000000';
/** PRD FR-05: no new acceptance within one hour of the start. Applications follow the same cutoff. */
export const CUTOFF_MS = 3600_000;

export function currentUser(s: AppState = getState()): User | null {
  return s.session ? (s.users[s.session.userId] ?? null) : null;
}

const findUserByMobile = (s: AppState, mobile: string) =>
  Object.values(s.users).find((u) => !u.demo && u.mobile === mobile);

function updateUser(s: AppState, id: string, patch: Partial<User>): AppState {
  return { ...s, users: { ...s.users, [id]: { ...s.users[id], ...patch } } };
}

// ---------- Language ----------

/** confirm = false previews a language on the first-launch picker without dismissing it. */
export function setLanguage(lang: Lang, confirm = true) {
  setState((s) => {
    const user = currentUser(s);
    const next = { ...s, lang, langChosen: s.langChosen || confirm };
    return user ? updateUser(next, user.id, { language: lang }) : next;
  });
}

// ---------- OTP authentication ----------

export type OtpRequestError = 'mobile' | 'name' | 'notRegistered' | 'delivery' | 'cooldown';

export function requestOtp(mode: OtpMode, mobile: string, name?: string): Result<OtpRequest, OtpRequestError> {
  const s = getState();
  if (!MOBILE_RE.test(mobile)) return fail('mobile');
  const cleaned = cleanName(name ?? '');
  if (mode === 'create' && cleaned.length < 2) return fail('name');
  if (mode === 'signIn' && !findUserByMobile(s, mobile)) return fail('notRegistered');
  if (mobile === DEMO_FAILING_MOBILE) return fail('delivery');

  const t = now();
  // Rate limit: reuse the pending request for the same number until the resend window opens.
  if (s.otp && s.otp.mobile === mobile && t < s.otp.resendAvailableAt && t < s.otp.expiresAt) {
    const otp = { ...s.otp, mode, name: mode === 'create' ? cleaned : s.otp.name };
    setState((st) => ({ ...st, otp }));
    return ok(otp);
  }

  const otp: OtpRequest = {
    mobile,
    mode,
    name: mode === 'create' ? cleaned : undefined,
    code: String(Math.floor(100000 + Math.random() * 900000)),
    sentAt: t,
    expiresAt: t + OTP_TTL_MS,
    resendAvailableAt: t + OTP_RESEND_MS,
    attemptsLeft: OTP_ATTEMPTS,
  };
  setState((st) => ({ ...st, otp }));
  return ok(otp);
}

export function resendOtp(): Result<OtpRequest, OtpRequestError | 'noRequest'> {
  const { otp } = getState();
  if (!otp) return fail('noRequest');
  if (now() < otp.resendAvailableAt) return fail('cooldown');
  setState((s) => ({ ...s, otp: null }));
  return requestOtp(otp.mode, otp.mobile, otp.name);
}

export function cancelOtp() {
  setState((s) => ({ ...s, otp: null }));
}

export type VerifyError = 'noRequest' | 'format' | 'expired' | 'locked' | 'wrong';

export function verifyOtp(code: string): Result<User, VerifyError> {
  const s = getState();
  const otp = s.otp;
  if (!otp) return fail('noRequest');
  if (!/^\d{6}$/.test(code)) return fail('format');
  const t = now();
  if (t >= otp.expiresAt) return fail('expired');
  if (otp.attemptsLeft <= 0) return fail('locked');
  if (code !== otp.code) {
    const attemptsLeft = otp.attemptsLeft - 1;
    setState((st) => ({ ...st, otp: { ...otp, attemptsLeft } }));
    return attemptsLeft <= 0 ? fail('locked') : fail('wrong', attemptsLeft);
  }

  let user = findUserByMobile(s, otp.mobile);
  let next: AppState = { ...s, otp: null };
  if (!user) {
    user = {
      id: uid('user'),
      mobile: otp.mobile,
      name: otp.name ?? '',
      language: s.lang,
      createdAt: t,
    };
    next = { ...next, users: { ...next.users, [user.id]: user } };
  }
  next = { ...next, session: { userId: user.id, activeRole: user.lastRole ?? null, startedAt: t } };
  replaceState(next);
  return ok(user);
}

export function signOut() {
  setState((s) => ({ ...s, session: null }));
}

// ---------- Roles and profiles ----------

export function chooseRole(role: Role) {
  setState((s) => {
    if (!s.session) return s;
    return updateUser({ ...s, session: { ...s.session, activeRole: role } }, s.session.userId, { lastRole: role });
  });
}

export function hasProfile(user: User | null, role: Role): boolean {
  return Boolean(user && (role === 'farmer' ? user.farmer : user.labourer));
}

export function saveFarmerProfile(form: FarmerForm): Result<FarmerProfile, 'auth' | 'invalid'> {
  const s = getState();
  const user = currentUser(s);
  if (!user) return fail('auth');
  const { errors, farmSizeAcres } = validateFarmer(form);
  if (Object.keys(errors).length) return fail('invalid');
  const profile: FarmerProfile = {
    name: cleanName(form.name),
    location: form.location!,
    district: cleanName(form.district),
    state: form.state,
    farmSizeAcres,
    crops: form.crops,
    updatedAt: now(),
  };
  setState((st) => {
    const next = updateUser(st, user.id, { farmer: profile, name: user.name || profile.name });
    return { ...next, events: [...next.events, event('profile.saved', user.id, user.id)] };
  });
  return ok(profile);
}

export function saveLabourerProfile(form: LabourerForm): Result<LabourerProfile, 'auth' | 'invalid'> {
  const s = getState();
  const user = currentUser(s);
  if (!user) return fail('auth');
  const { errors, experienceYears, expectedWage } = validateLabourer(form);
  if (Object.keys(errors).length) return fail('invalid');
  const profile: LabourerProfile = {
    name: cleanName(form.name),
    location: form.location!,
    district: cleanName(form.district),
    state: form.state,
    skills: form.skills,
    experienceYears,
    expectedWage,
    available: form.available,
    updatedAt: now(),
  };
  setState((st) => {
    const next = updateUser(st, user.id, { labourer: profile, name: user.name || profile.name });
    return { ...next, events: [...next.events, event('profile.saved', user.id, user.id)] };
  });
  return ok(profile);
}

export function setAvailability(available: boolean) {
  setState((s) => {
    const user = currentUser(s);
    if (!user?.labourer) return s;
    return updateUser(s, user.id, { labourer: { ...user.labourer, available, updatedAt: now() } });
  });
}

// ---------- Jobs ----------

export function createJob(draft: JobDraft): Result<Job, 'auth' | 'noProfile' | 'invalid'> {
  const s = getState();
  const user = currentUser(s);
  if (!user) return fail('auth');
  if (!user.farmer) return fail('noProfile');
  const { input } = validateJob(draft, now());
  if (!input) return fail('invalid');
  const t = now();
  const job: Job = {
    ...input,
    id: uid('job'),
    farmerId: user.id,
    farmerName: user.farmer.name,
    status: 'open',
    createdAt: t,
    publishedAt: t,
    demo: false,
  };
  setState((st) => ({ ...st, jobs: [...st.jobs, job], events: [...st.events, event('job.published', user.id, job.id)] }));
  return ok(job);
}

export const jobStartEpoch = (job: Job) => istToEpoch(job.workDate, job.startTime);
export const isAcceptingApplications = (job: Job, at: number = now()) =>
  job.status === 'open' && at < jobStartEpoch(job) - CUTOFF_MS;

const ACTIVE_APPLICATION: Application['status'][] = ['submitted', 'offered', 'accepted'];
export const isActiveApplication = (a: Application) => ACTIVE_APPLICATION.includes(a.status);

export function activeApplicationFor(s: AppState, jobId: string, labourerId: string) {
  return s.applications.find((a) => a.jobId === jobId && a.labourerId === labourerId && isActiveApplication(a));
}

export type ApplyError = 'auth' | 'noProfile' | 'notFound' | 'ownJob' | 'notOpen' | 'duplicate';

export function applyToJob(jobId: string): Result<Application, ApplyError> {
  const s = getState();
  const user = currentUser(s);
  if (!user) return fail('auth');
  if (!user.labourer) return fail('noProfile');
  const job = s.jobs.find((j) => j.id === jobId);
  if (!job) return fail('notFound');
  if (job.farmerId === user.id) return fail('ownJob');
  if (!isAcceptingApplications(job)) return fail('notOpen');
  // One active application per labourer per job (FR-05). Repeated taps return the same error, never a duplicate.
  if (activeApplicationFor(s, jobId, user.id)) return fail('duplicate');

  const t = now();
  const application: Application = {
    id: uid('app'),
    jobId,
    labourerId: user.id,
    labourerName: user.labourer.name,
    status: 'submitted',
    createdAt: t,
    updatedAt: t,
  };
  setState((st) => ({
    ...st,
    applications: [...st.applications, application],
    events: [...st.events, event('application.submitted', user.id, application.id)],
  }));
  return ok(application);
}

export function withdrawApplication(applicationId: string): Result<Application, 'auth' | 'notFound' | 'notActive'> {
  const s = getState();
  const user = currentUser(s);
  if (!user) return fail('auth');
  const app = s.applications.find((a) => a.id === applicationId && a.labourerId === user.id);
  if (!app) return fail('notFound');
  if (app.status !== 'submitted') return fail('notActive');
  const updated: Application = { ...app, status: 'withdrawn', updatedAt: now() };
  setState((st) => ({
    ...st,
    applications: st.applications.map((a) => (a.id === app.id ? updated : a)),
    events: [...st.events, event('application.withdrawn', user.id, app.id)],
  }));
  return ok(updated);
}

// ---------- Demo utilities ----------

export function resetDemoData() {
  const lang = getState().lang;
  clearAllDrafts();
  replaceState({ ...createInitialState(now()), lang, langChosen: true });
}
