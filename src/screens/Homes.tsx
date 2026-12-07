import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { JobCard } from '../components/JobCard';
import { RoleScreen } from '../components/Layout';
import { currentUser, isActiveApplication, isAcceptingApplications, setAvailability } from '../data/api';
import { findNearbyJobs, emptyFilters } from '../data/discovery';
import { districtName, placeName } from '../data/display';
import { now, useAppState } from '../data/store';
import { useT } from '../i18n';

function Hero({ name, place }: { name: string; place: string }) {
  const { t } = useT();
  return (
    <section className="hero-card" aria-label={`${t('home.greeting')}, ${name}`}>
      <span className="hero-card__meta">{t('home.greeting')},</span>
      <span className="hero-card__name">{name}</span>
      <span className="hero-card__meta">{place}</span>
    </section>
  );
}

export function FarmerHome() {
  const state = useAppState();
  const user = currentUser(state)!;
  const profile = user.farmer!;
  const { t, lang } = useT();
  const myJobs = state.jobs.filter((j) => j.farmerId === user.id);
  const openJobs = myJobs.filter((j) => isAcceptingApplications(j));
  const applicants = state.applications.filter((a) => myJobs.some((j) => j.id === a.jobId) && isActiveApplication(a));
  const workersNeeded = openJobs.reduce((sum, j) => sum + j.workers, 0);
  const recent = [...myJobs].sort((a, b) => b.publishedAt - a.publishedAt).slice(0, 3);

  return (
    <RoleScreen role="farmer" title={t('app.name')}>
      <Hero name={profile.name} place={`${placeName(profile.location, lang)}, ${districtName(profile.location, lang) || profile.district}`} />
      <div className="stat-grid">
        <div className="stat">
          <span className="stat__value">{openJobs.length}</span>
          <span className="stat__label">{t('home.openJobs')}</span>
        </div>
        <div className="stat">
          <span className="stat__value">{applicants.length}</span>
          <span className="stat__label">{t('home.applicants')}</span>
        </div>
        <div className="stat">
          <span className="stat__value">{workersNeeded}</span>
          <span className="stat__label">{t('home.workersNeeded')}</span>
        </div>
      </div>
      <h2 className="section-heading">{t('home.quickActions')}</h2>
      <div className="quick-actions">
        <Link to="/farmer/post" className="quick-action">
          <Icon name="plus" size={20} />
          {t('home.postJob')}
        </Link>
        <Link to="/farmer/jobs" className="quick-action">
          <Icon name="list" size={20} />
          {t('home.myJobs')}
        </Link>
      </div>
      <div className="section-heading">
        <h2 style={{ font: 'inherit' }}>{t('myJobs.title')}</h2>
        {myJobs.length > 0 && <Link to="/farmer/jobs">{t('common.seeAll')}</Link>}
      </div>
      {recent.length === 0 ? (
        <div className="empty-state">
          <p>{t('home.noJobsYet')}</p>
          <Link to="/farmer/post" className="btn btn--primary btn--block">
            {t('home.postJob')}
          </Link>
        </div>
      ) : (
        <ul className="job-list">
          {recent.map((job) => (
            <li key={job.id}>
              <JobCard job={job} to={`/farmer/jobs/${job.id}`} />
            </li>
          ))}
        </ul>
      )}
    </RoleScreen>
  );
}

export function LabourerHome() {
  const state = useAppState();
  const user = currentUser(state)!;
  const profile = user.labourer!;
  const { t, lang } = useT();
  const nearby = useMemo(
    () => findNearbyJobs(state.jobs.filter((j) => j.farmerId !== user.id), profile.location, emptyFilters, now()),
    [state.jobs, profile.location, user.id],
  );
  const myApps = state.applications.filter((a) => a.labourerId === user.id && isActiveApplication(a));

  return (
    <RoleScreen role="labourer" title={t('app.name')}>
      <Hero name={profile.name} place={`${placeName(profile.location, lang)}, ${districtName(profile.location, lang) || profile.district}`} />
      <div className="card">
        <div className="switch-row">
          <div className="stack" style={{ gap: 2 }}>
            <span className="field__label" id="home-availability">
              {t('profile.availability')}
            </span>
            <span className="field__hint">{t('profile.availabilityHint')}</span>
          </div>
          <button
            type="button"
            role="switch"
            className="switch"
            aria-checked={profile.available}
            aria-labelledby="home-availability"
            onClick={() => setAvailability(!profile.available)}
          />
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat">
          <span className="stat__value">{myApps.length}</span>
          <span className="stat__label">{t('home.applied')}</span>
        </div>
        <div className="stat">
          <span className="stat__value">{nearby.length}</span>
          <span className="stat__label">{t('home.nearby')}</span>
        </div>
        <div className="stat">
          <span className="stat__value">{profile.expectedWage ? `₹${profile.expectedWage}` : '—'}</span>
          <span className="stat__label">{t('profile.wage')}</span>
        </div>
      </div>
      <h2 className="section-heading">{t('home.quickActions')}</h2>
      <div className="quick-actions">
        <Link to="/labourer/jobs" className="quick-action">
          <Icon name="search" size={20} />
          {t('home.browseJobs')}
        </Link>
        <Link to="/labourer/applications" className="quick-action">
          <Icon name="doc" size={20} />
          {t('home.myApplications')}
        </Link>
      </div>
      <div className="section-heading">
        <h2 style={{ font: 'inherit' }}>{t('home.nearbyJobs')}</h2>
        <Link to="/labourer/jobs">{t('common.seeAll')}</Link>
      </div>
      {nearby.length === 0 ? (
        <div className="empty-state">
          <p>{t('browse.empty', { km: 15 })}</p>
        </div>
      ) : (
        <ul className="job-list">
          {nearby.slice(0, 3).map(({ job, km }) => (
            <li key={job.id}>
              <JobCard job={job} km={km} to={`/labourer/jobs/${job.id}`} badge={{ text: t('job.open'), tone: 'open' }} />
            </li>
          ))}
        </ul>
      )}
    </RoleScreen>
  );
}
