import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { currentUser, hasProfile } from './data/api';
import { useAppState } from './data/store';
import type { AppState, Role } from './data/types';

export const homePath = (role: Role) => (role === 'farmer' ? '/farmer' : '/labourer');
export const setupPath = (role: Role) => (role === 'farmer' ? '/setup/farmer' : '/setup/labourer');

/** Where a user should be right now, so interrupted onboarding resumes at the right step (FR-01). */
export function nextPath(s: AppState): string {
  const user = currentUser(s);
  if (!s.session || !user) return '/';
  const role = s.session.activeRole;
  if (!role) return '/role';
  if (!hasProfile(user, role)) return setupPath(role);
  return homePath(role);
}

export function RequireSession({ children }: { children: ReactNode }) {
  const s = useAppState();
  if (!s.session || !currentUser(s)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

/** The active role's profile must be complete before its main actions (FR-01). */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const s = useAppState();
  const user = currentUser(s);
  if (!s.session || !user) return <Navigate to="/" replace />;
  if (s.session.activeRole !== role || !hasProfile(user, role)) return <Navigate to={nextPath(s)} replace />;
  return <>{children}</>;
}
