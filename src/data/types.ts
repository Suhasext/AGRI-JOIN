export type Lang = 'en' | 'kn';
export type Role = 'farmer' | 'labourer';
export type WageUnit = 'day' | 'acre' | 'hour';

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** A chosen location. `placeId` is set when picked from the pilot list; `gps` when from the device. */
export interface PlaceSelection extends GeoPoint {
  source: 'list' | 'gps';
  placeId?: string;
  /** Free label for GPS picks; list picks are labelled from the catalog in the active language. */
  label?: string;
  district: string;
  accuracyM?: number;
}

export interface FarmerProfile {
  name: string;
  location: PlaceSelection;
  district: string;
  state: string;
  farmSizeAcres: number | null;
  crops: string[];
  updatedAt: number;
}

export interface LabourerProfile {
  name: string;
  location: PlaceSelection;
  district: string;
  state: string;
  skills: string[];
  experienceYears: number | null;
  expectedWage: number | null;
  available: boolean;
  updatedAt: number;
}

export interface User {
  id: string;
  mobile: string;
  name: string;
  language: Lang;
  createdAt: number;
  farmer?: FarmerProfile;
  labourer?: LabourerProfile;
  /** Last role the user chose; restores the workspace after sign-in or an interrupted setup. */
  lastRole?: Role;
  /** Seeded demo users cannot be signed into; they only own demo jobs. */
  demo?: boolean;
}

export interface Session {
  userId: string;
  activeRole: Role | null;
  startedAt: number;
}

export type OtpMode = 'create' | 'signIn';

export interface OtpRequest {
  mobile: string;
  mode: OtpMode;
  name?: string;
  /** Demo only: a real backend never sends the code to the client. */
  code: string;
  sentAt: number;
  expiresAt: number;
  resendAvailableAt: number;
  attemptsLeft: number;
}

export type JobStatus = 'draft' | 'open' | 'filled' | 'completed' | 'cancelled';

export interface JobInput {
  crop: string | null;
  category: string;
  location: PlaceSelection;
  workers: number;
  wage: number;
  wageUnit: WageUnit;
  /** YYYY-MM-DD, India time. */
  workDate: string;
  /** HH:mm, 24h, India time. */
  startTime: string;
  durationDays: number;
  notes: string;
}

export interface Job extends JobInput {
  id: string;
  farmerId: string;
  farmerName: string;
  status: JobStatus;
  createdAt: number;
  publishedAt: number;
  demo: boolean;
}

export type ApplicationStatus =
  | 'submitted'
  | 'offered'
  | 'accepted'
  | 'declined'
  | 'rejected'
  | 'withdrawn'
  | 'expired'
  | 'cancelled';

export interface Application {
  id: string;
  jobId: string;
  labourerId: string;
  labourerName: string;
  status: ApplicationStatus;
  createdAt: number;
  updatedAt: number;
}

export interface LifecycleEvent {
  id: string;
  at: number;
  actorId: string;
  type: 'job.published' | 'application.submitted' | 'application.withdrawn' | 'profile.saved';
  refId: string;
}

/** Saved, unvalidated job form values (strings as typed). */
export interface JobDraft {
  crop: string;
  category: string;
  location: PlaceSelection | null;
  workers: string;
  wage: string;
  wageUnit: WageUnit;
  workDate: string;
  startTime: string;
  durationDays: string;
  notes: string;
}

export interface AppState {
  version: 1;
  lang: Lang;
  /** True once the user has picked a language on this device. */
  langChosen: boolean;
  users: Record<string, User>;
  session: Session | null;
  otp: OtpRequest | null;
  jobs: Job[];
  applications: Application[];
  events: LifecycleEvent[];
}
