import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { JobCard } from '../components/JobCard';
import { DetailsCard, FarmCard, JobHeader } from '../components/JobDetails';
import { DemoNote, RoleScreen } from '../components/Layout';
import { LocationPicker } from '../components/LocationPicker';
import { PickerField } from '../components/Picker';
import {
  activeApplicationFor,
  applyToJob,
  currentUser,
  isAcceptingApplications,
  withdrawApplication,
  type ApplyError,
} from '../data/api';
import { CROPS, DEFAULT_RADIUS_KM, label, WORK_CATEGORIES } from '../data/catalog';
import { emptyFilters, findNearbyJobs, type JobFilters } from '../data/discovery';
import { jobTitle } from '../data/display';
import { distanceKm } from '../data/geo';
import { now, useAppState } from '../data/store';
import { formatEpochDate } from '../data/time';
import type { PlaceSelection } from '../data/types';
import { useDraft } from '../data/useDraft';
import { useT, type MessageKey } from '../i18n';

const WAGE_STEPS = ['300', '400', '500', '600'];

/** Figma "Browse Jobs" (2:9): nearest-first list within 15 km with crop, work-type and wage filters (FR-04). */
export function BrowseJobs() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  // Filters and the search location persist so returning from a job keeps the same results.
  const prefs = useDraft<JobFilters & { origin: PlaceSelection | null }>(`browse-${user.id}`, () => ({
    ...emptyFilters,
    origin: null,
  }));
  const origin = prefs.value.origin ?? user.labourer!.location;
  const filters: JobFilters = { crop: prefs.value.crop, category: prefs.value.category, minWage: prefs.value.minWage };
  const results = useMemo(
    () => findNearbyJobs(state.jobs, origin, filters, now()),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- filters is rebuilt each render; depend on its fields
    [state.jobs, origin, filters.crop, filters.category, filters.minWage],
  );
  const filtered = Boolean(filters.crop || filters.category || filters.minWage);
  const any = { value: '', label: t('browse.any') };

  return (
    <RoleScreen role="labourer" title={t('browse.title')}>
      <section className="filter-bar" aria-label={t('browse.filters')}>
        <LocationPicker
          label={t('location.choose')}
          value={origin}
          onChange={(o) => prefs.update({ origin: o })}
          hint={`${t('browse.radius', { km: DEFAULT_RADIUS_KM })} · ${t('location.pilotArea')}`}
        />
        <div className="filter-grid">
          <PickerField
            compact
            label={t('browse.crop')}
            value={filters.crop}
            placeholder={t('browse.any')}
            options={[any, { value: 'none', label: t('post.cropNone') }, ...CROPS.map((c) => ({ value: c.id, label: label(c, lang) }))]}
            onChange={(crop) => prefs.update({ crop })}
          />
          <PickerField
            compact
            label={t('browse.category')}
            value={filters.category}
            placeholder={t('browse.any')}
            options={[any, ...WORK_CATEGORIES.map((c) => ({ value: c.id, label: label(c, lang) }))]}
            onChange={(category) => prefs.update({ category })}
          />
          <PickerField
            compact
            label={t('browse.minWage')}
            value={filters.minWage}
            placeholder={t('browse.any')}
            options={[any, ...WAGE_STEPS.map((w) => ({ value: w, label: `₹${w}+/${t('unit.day')}` }))]}
            onChange={(minWage) => prefs.update({ minWage })}
          />
          {filtered && (
            <button
              type="button"
              className="btn btn--outline"
              style={{ alignSelf: 'end', minHeight: 48, borderRadius: 12, fontSize: 14 }}
              onClick={() => prefs.update({ ...emptyFilters })}
            >
              {t('browse.clear')}
            </button>
          )}
        </div>
      </section>

      <p className="results-summary" role="status" aria-live="polite">
        {results.length === 1
          ? t('browse.resultsOne', { km: DEFAULT_RADIUS_KM })
          : t('browse.results', { n: results.length, km: DEFAULT_RADIUS_KM })}
      </p>

      {results.length === 0 ? (
        <div className="empty-state">
          <p>{t('browse.empty', { km: DEFAULT_RADIUS_KM })}</p>
          <p>{t('browse.emptyHint')}</p>
          {filtered && (
            <button type="button" className="btn btn--outline btn--block" onClick={() => prefs.update({ ...emptyFilters })}>
              {t('browse.clear')}
            </button>
          )}
        </div>
      ) : (
        <ul className="job-list">
          {results.map(({ job, km }) => {
            const applied = activeApplicationFor(state, job.id, user.id);
            const own = job.farmerId === user.id;
            return (
              <li key={job.id}>
                <JobCard
                  job={job}
                  km={km}
                  to={`/labourer/jobs/${job.id}`}
                  badge={
                    own
                      ? { text: t('browse.yourJob'), tone: 'muted' }
                      : applied
                        ? { text: t('browse.applied'), tone: 'pending' }
                        : { text: t('job.open'), tone: 'open' }
                  }
                />
              </li>
            );
          })}
        </ul>
      )}
      <p className="field__hint">{t('common.approxDistanceNote')}</p>
    </RoleScreen>
  );
}

const APPLY_ERRORS: Partial<Record<ApplyError, MessageKey>> = {
  duplicate: 'job.err.duplicate',
  ownJob: 'job.ownJob',
  notOpen: 'job.notOpen',
  notFound: 'job.notFound',
  noProfile: 'job.needLabourerProfile',
};

/** Figma "Job Details — Apply" (2:10) and "Application Submitted" (2:11). */
export function JobDetails() {
  const { id } = useParams();
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  const [error, setError] = useState<MessageKey | null>(null);
  const [notice, setNotice] = useState<MessageKey | null>(null);
  const job = state.jobs.find((j) => j.id === id);

  if (!job) {
    return (
      <RoleScreen role="labourer" title={t('job.jobDetails')}>
        <div className="empty-state">
          <p>{t('job.notFound')}</p>
          <Link to="/labourer/jobs" className="btn btn--primary btn--block">
            {t('home.browseJobs')}
          </Link>
        </div>
      </RoleScreen>
    );
  }

  const km = distanceKm(user.labourer!.location, job.location);
  const application = activeApplicationFor(state, job.id, user.id);
  const own = job.farmerId === user.id;
  const open = isAcceptingApplications(job);

  const apply = () => {
    setNotice(null);
    const res = applyToJob(job.id);
    setError(res.ok ? null : (APPLY_ERRORS[res.error] ?? 'job.err.generic'));
  };

  const withdraw = () => {
    if (!application) return;
    const res = withdrawApplication(application.id);
    if (res.ok) setNotice('job.withdrawn');
    else setError('job.err.generic');
  };

  let action;
  if (application) {
    action = (
      <>
        <div className="action-bar__status" role="status">
          <span className="badge badge--pending">{t('job.pending')}</span>
          <span>{t('job.applied')}</span>
        </div>
        {application.status === 'submitted' && (
          <button type="button" className="link-btn" style={{ alignSelf: 'center' }} onClick={withdraw}>
            {t('job.withdraw')}
          </button>
        )}
      </>
    );
  } else if (own) {
    action = <p className="action-bar__status text-muted">{t('job.ownJob')}</p>;
  } else if (!open) {
    action = <p className="action-bar__status text-muted">{t('job.notOpen')}</p>;
  } else {
    action = (
      <button type="button" className="btn btn--primary btn--block btn--compact" onClick={apply}>
        {t('job.apply')}
      </button>
    );
  }

  return (
    <div className="screen" data-role="labourer">
      <JobHeader
        job={job}
        backTo="/labourer/jobs"
        status={<span className="badge badge--open-dark">{t(open ? 'job.open' : 'job.closed')}</span>}
      />
      <main className="screen__body screen__body--with-actionbar" style={{ gap: 13, paddingTop: 15 }}>
        <FarmCard name={job.farmerName} demo={job.demo} />
        <DetailsCard job={job} km={km} />
        {application && <DemoNote>{t('job.applyDemo')}</DemoNote>}
        <p className="field__hint">
          {t('job.posted')}: {formatEpochDate(job.publishedAt, lang)}
        </p>
      </main>
      <div className="action-bar" aria-label={jobTitle(job, lang)}>
        <div role="alert">{error && <p className="form-alert form-alert--error">{t(error)}</p>}</div>
        <div role="status">{notice && <p className="form-alert form-alert--info">{t(notice)}</p>}</div>
        {action}
      </div>
    </div>
  );
}

/** Figma "My Applications" (2:13). */
export function MyApplications() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  const apps = state.applications
    .filter((a) => a.labourerId === user.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <RoleScreen role="labourer" title={t('apps.title')}>
      {apps.length === 0 ? (
        <div className="empty-state">
          <p>{t('apps.empty')}</p>
          <Link to="/labourer/jobs" className="btn btn--primary btn--block">
            {t('home.browseJobs')}
          </Link>
        </div>
      ) : (
        <ul className="job-list">
          {apps.map((a) => {
            const job = state.jobs.find((j) => j.id === a.jobId);
            if (!job) return null;
            const pending = a.status === 'submitted';
            return (
              <li key={a.id}>
                <JobCard
                  job={job}
                  km={distanceKm(user.labourer!.location, job.location)}
                  to={`/labourer/jobs/${job.id}`}
                  badge={{ text: t(pending ? 'job.pending' : 'apps.withdrawn'), tone: pending ? 'pending' : 'muted' }}
                  extra={t('apps.appliedOn', { date: formatEpochDate(a.createdAt, lang) })}
                />
              </li>
            );
          })}
        </ul>
      )}
    </RoleScreen>
  );
}
