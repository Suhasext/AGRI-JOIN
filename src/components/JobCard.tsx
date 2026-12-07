import { Link } from 'react-router-dom';
import type { Job } from '../data/types';
import { jobTitle, placeName, wageText, workersText } from '../data/display';
import { displayKm } from '../data/geo';
import { formatDateRange } from '../data/time';
import { useT } from '../i18n';
import { Icon } from './Icon';

interface JobCardProps {
  job: Job;
  to: string;
  km?: number;
  badge?: { text: string; tone: 'open' | 'pending' | 'muted' };
  extra?: string;
}

/** Job card from Figma "Browse Jobs" (2:9): title + wage, place + distance, farmer, workers, dates. */
export function JobCard({ job, to, km, badge, extra }: JobCardProps) {
  const { t, lang } = useT();
  const wage = wageText(job.wage, job.wageUnit, lang);
  return (
    <Link to={to} className="job-card">
      <span className="job-card__heading">
        <span className="job-card__title">{jobTitle(job, lang)}</span>
        <span className="wage">
          <span className="wage__amount">{wage.amount}</span>
          <span className="wage__unit">{wage.unit}</span>
        </span>
      </span>
      <span className="meta">
        <span className="meta__item">
          <Icon name="pin" size={13} />
          {placeName(job.location, lang)}
        </span>
        {km !== undefined && (
          <span className="meta__item">
            <Icon name="direction" size={13} />
            {t('common.approxKm', { km: displayKm(km) })}
          </span>
        )}
      </span>
      <span className="meta">{job.farmerName}</span>
      <span className="row row--between">
        <span className="meta__item meta">
          <Icon name="users" size={13} />
          {workersText(job.workers, lang)}
        </span>
        <span className="row" style={{ gap: 6 }}>
          {job.demo && <span className="badge badge--demo">{t('common.demo')}</span>}
          {badge && <span className={`badge badge--${badge.tone}`}>{badge.text}</span>}
        </span>
      </span>
      <span className="job-card__divider" />
      <span className="row row--between meta">
        <span>{formatDateRange(job.workDate, job.durationDays, lang)}</span>
        {extra && <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>{extra}</span>}
      </span>
    </Link>
  );
}
