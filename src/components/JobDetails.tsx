import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import leafSm from '../assets/figma/leaf-sm.svg';
import { findCategory, findCrop, label } from '../data/catalog';
import { districtName, jobTitle, placeName, wageText, workersText } from '../data/display';
import { displayKm } from '../data/geo';
import type { JobInput, Lang } from '../data/types';
import { formatDateRange, formatTime } from '../data/time';
import { useT } from '../i18n';
import { Icon } from './Icon';

type JobLike = JobInput & { farmerName: string; demo?: boolean };

/** Coloured header from Figma "Job Details — Apply" (2:10). */
export function JobHeader({ job, km, status, backTo }: { job: JobLike; km?: number; status?: ReactNode; backTo?: string }) {
  const { t, lang } = useT();
  const navigate = useNavigate();
  const wage = wageText(job.wage, job.wageUnit, lang);
  return (
    <header className="detail-header">
      <button
        type="button"
        className="detail-header__back"
        aria-label={t('common.back')}
        onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
      >
        <Icon name="back" size={21} />
      </button>
      <div className="detail-header__title-row">
        <h1 className="detail-header__title">{jobTitle(job, lang)}</h1>
        {status}
      </div>
      <div className="detail-header__meta">
        <span className="meta__item">
          <Icon name="cash" size={13} />
          {wage.amount}
          {wage.unit}
        </span>
        <span className="meta__item">
          <Icon name="pin" size={13} />
          {placeName(job.location, lang)}
        </span>
        {km !== undefined && <span className="meta__item">{t('common.approxKm', { km: displayKm(km) })}</span>}
      </div>
    </header>
  );
}

export function FarmCard({ name, demo }: { name: string; demo?: boolean }) {
  const { t } = useT();
  return (
    <section className="card" aria-labelledby="farm-details-title">
      <h2 className="title-md" id="farm-details-title">
        {t('job.farmDetails')}
      </h2>
      <div className="person">
        <span className="person__avatar">
          <img src={leafSm} alt="" width={23} height={23} />
        </span>
        <span className="stack" style={{ gap: 3 }}>
          <span className="person__name">{name}</span>
          <span className="text-sm text-muted">{t('job.noRatings')}</span>
        </span>
      </div>
      {demo && <p className="demo-note">{t('job.demoListing')}</p>}
    </section>
  );
}

export function detailRows(job: JobLike, lang: Lang, t: ReturnType<typeof useT>['t'], km?: number) {
  const wage = wageText(job.wage, job.wageUnit, lang);
  const rows: { label: string; value: string; wage?: boolean }[] = [
    { label: t('job.workType'), value: label(findCategory(job.category), lang) },
    { label: t('job.crop'), value: job.crop ? label(findCrop(job.crop), lang) : t('post.cropNone') },
    { label: t('job.workDates'), value: formatDateRange(job.workDate, job.durationDays, lang) },
    { label: t('job.startTime'), value: `${formatTime(job.startTime, lang)} IST` },
    { label: t('job.workersNeeded'), value: workersText(job.workers, lang) },
    {
      label: t('job.location'),
      value: [...new Set([placeName(job.location, lang), districtName(job.location, lang)].filter(Boolean))].join(', '),
    },
    { label: t('job.wage'), value: `${wage.amount}${wage.unit}`, wage: true },
  ];
  if (km !== undefined) rows.push({ label: t('job.distance'), value: t('job.distanceAway', { km: displayKm(km) }) });
  if (job.notes) rows.push({ label: t('job.notes'), value: job.notes });
  return rows;
}

export function DetailsCard({ job, km, title }: { job: JobLike; km?: number; title?: string }) {
  const { t, lang } = useT();
  return (
    <section className="card" aria-labelledby="job-details-title">
      <h2 className="title-md" id="job-details-title">
        {title ?? t('job.jobDetails')}
      </h2>
      <dl className="detail-rows">
        {detailRows(job, lang, t, km).map((r) => (
          <div className="detail-row" key={r.label}>
            <dt>{r.label}</dt>
            <dd className={r.wage ? 'is-wage' : undefined}>{r.value}</dd>
          </div>
        ))}
      </dl>
      {km !== undefined && <p className="field__hint">{t('common.approxDistanceNote')}</p>}
    </section>
  );
}
