import { Link, useParams } from 'react-router-dom';
import { JobCard } from '../components/JobCard';
import { DetailsCard, JobHeader } from '../components/JobDetails';
import { RoleScreen } from '../components/Layout';
import { currentUser, isAcceptingApplications, isActiveApplication } from '../data/api';
import { findCategory, label } from '../data/catalog';
import { useAppState } from '../data/store';
import { formatEpochDate } from '../data/time';
import { useT } from '../i18n';

/** "My Jobs" for farmers: newest first, with applicant counts. */
export function MyJobs() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t } = useT();
  const jobs = state.jobs.filter((j) => j.farmerId === user.id).sort((a, b) => b.publishedAt - a.publishedAt);

  return (
    <RoleScreen role="farmer" title={t('myJobs.title')}>
      {jobs.length === 0 ? (
        <div className="empty-state">
          <p>{t('myJobs.empty')}</p>
          <Link to="/farmer/post" className="btn btn--primary btn--block">
            {t('home.postJob')}
          </Link>
        </div>
      ) : (
        <ul className="job-list">
          {jobs.map((job) => {
            const n = state.applications.filter((a) => a.jobId === job.id && isActiveApplication(a)).length;
            const open = isAcceptingApplications(job);
            return (
              <li key={job.id}>
                <JobCard
                  job={job}
                  to={`/farmer/jobs/${job.id}`}
                  badge={{ text: t(open ? 'job.open' : 'job.closed'), tone: open ? 'open' : 'muted' }}
                  extra={n === 1 ? t('myJobs.applicantsOne') : t('myJobs.applicants', { n })}
                />
              </li>
            );
          })}
        </ul>
      )}
    </RoleScreen>
  );
}

/** Farmer's view of one job with its applicants. Hiring and offers come in the next version. */
export function FarmerJobDetail() {
  const { id } = useParams();
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  const job = state.jobs.find((j) => j.id === id && j.farmerId === user.id);

  if (!job) {
    return (
      <RoleScreen role="farmer" title={t('myJobs.title')}>
        <div className="empty-state">
          <p>{t('job.notFound')}</p>
          <Link to="/farmer/jobs" className="btn btn--primary btn--block">
            {t('post.viewMyJobs')}
          </Link>
        </div>
      </RoleScreen>
    );
  }

  const open = isAcceptingApplications(job);
  const applicants = state.applications.filter((a) => a.jobId === job.id && isActiveApplication(a));

  return (
    <div className="screen" data-role="farmer">
      <JobHeader
        job={job}
        backTo="/farmer/jobs"
        status={<span className="badge badge--open-dark">{t(open ? 'job.open' : 'job.closed')}</span>}
      />
      <main className="screen__body" style={{ gap: 13, paddingTop: 15 }}>
        <section className="card" aria-labelledby="applicants-title">
          <h2 className="title-md" id="applicants-title">
            {t('job.applicantsTitle')} ({applicants.length})
          </h2>
          {applicants.length === 0 ? (
            <p className="text-muted text-body">{t('job.noApplicants')}</p>
          ) : (
            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {applicants.map((a) => {
                const lab = state.users[a.labourerId]?.labourer;
                return (
                  <li className="applicant" key={a.id}>
                    <span className="row row--between">
                      <span className="person__name">{a.labourerName}</span>
                      <span className="badge badge--pending">{t('job.pending')}</span>
                    </span>
                    {lab && (
                      <span className="text-sm text-muted">
                        {lab.skills.map((s) => label(findCategory(s), lang)).join(', ')}
                        {lab.experienceYears != null && ` · ${t('job.yearsExp', { n: lab.experienceYears })}`}
                      </span>
                    )}
                    <span className="text-sm text-muted">{t('apps.appliedOn', { date: formatEpochDate(a.createdAt, lang) })}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <DetailsCard job={job} />
      </main>
    </div>
  );
}
