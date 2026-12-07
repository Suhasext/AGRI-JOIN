import { useSyncExternalStore } from 'react';
import type { AppState } from './types';
import { buildDemoData, refreshDemoJobs } from './seed';

/**
 * Local prototype store. All data lives in this browser's localStorage; there is no backend yet.
 * `api.ts` wraps every write with the validation a server would enforce.
 */
export const STORAGE_KEY = 'agrijoin.v1';

let clock: () => number = () => Date.now();
/** Test hook: replace the clock used for OTP expiry, cutoffs and timestamps. */
export const setClock = (fn: () => number) => {
  clock = fn;
};
export const now = () => clock();

function detectLang(): AppState['lang'] {
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('kn')) return 'kn';
  return 'en';
}

export function createInitialState(at: number = now()): AppState {
  const demo = buildDemoData(at);
  return {
    version: 1,
    lang: detectLang(),
    langChosen: false,
    users: demo.users,
    session: null,
    otp: null,
    jobs: demo.jobs,
    applications: [],
    events: [],
  };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (parsed.version === 1) return { ...parsed, jobs: refreshDemoJobs(parsed.jobs, now()) };
    }
  } catch {
    // Corrupt or unavailable storage: start fresh rather than crash.
  }
  return createInitialState();
}

let state: AppState = load();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode). The app keeps working for this session.
  }
}

export const getState = () => state;

export function setState(update: (s: AppState) => AppState) {
  const next = update(state);
  if (next === state) return;
  state = next;
  persist();
  listeners.forEach((l) => l());
}

export function replaceState(next: AppState) {
  state = next;
  persist();
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Keep several open tabs in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    state = load();
    listeners.forEach((l) => l());
  });
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState, getState);
}
