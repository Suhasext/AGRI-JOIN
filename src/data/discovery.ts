import type { GeoPoint, Job } from './types';
import { distanceKm } from './geo';
import { DEFAULT_RADIUS_KM } from './catalog';
import { isAcceptingApplications } from './api';

export interface JobFilters {
  crop: string; // '' = any, 'none' = not crop-specific
  category: string; // '' = any
  minWage: string; // '' = any; minimum daily wage. Per-acre and per-hour jobs can't be compared, so they're excluded.
}

export const emptyFilters: JobFilters = { crop: '', category: '', minWage: '' };

export interface NearbyJob {
  job: Job;
  km: number;
}

/**
 * PRD FR-04: open jobs within the radius of the origin, nearest first.
 * Ties on distance fall back to newest publication, then id, so the order is stable.
 */
export function findNearbyJobs(
  jobs: Job[],
  origin: GeoPoint,
  filters: JobFilters,
  at: number,
  radiusKm: number = DEFAULT_RADIUS_KM,
): NearbyJob[] {
  const minWage = Number(filters.minWage);
  return jobs
    .filter((job) => isAcceptingApplications(job, at))
    .filter((job) => {
      if (filters.crop === 'none') return job.crop === null;
      return !filters.crop || job.crop === filters.crop;
    })
    .filter((job) => !filters.category || job.category === filters.category)
    .filter((job) => !filters.minWage || !(minWage > 0) || (job.wageUnit === 'day' && job.wage >= minWage))
    .map((job) => ({ job, km: distanceKm(origin, job.location) }))
    .filter((r) => r.km <= radiusKm)
    .sort((a, b) => {
      const byDistance = Math.round(a.km * 1000) - Math.round(b.km * 1000);
      if (byDistance !== 0) return byDistance;
      if (b.job.publishedAt !== a.job.publishedAt) return b.job.publishedAt - a.job.publishedAt;
      return a.job.id.localeCompare(b.job.id);
    });
}
