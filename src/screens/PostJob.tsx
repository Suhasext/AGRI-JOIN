import { useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField } from '../components/Field';
import { Icon } from '../components/Icon';
import { DetailsCard } from '../components/JobDetails';
import { Dialog, RoleScreen } from '../components/Layout';
import { LocationPicker } from '../components/LocationPicker';
import { PickerField, ToggleGroup } from '../components/Picker';
import { createJob, currentUser } from '../data/api';
import { CROPS, label, WAGE_UNITS, WORK_CATEGORIES } from '../data/catalog';
import { now, useAppState } from '../data/store';
import { addDays, formatDate, formatTime, todayIST } from '../data/time';
import type { JobDraft, WageUnit } from '../data/types';
import { useDraft } from '../data/useDraft';
import { emptyJobDraft, validateJob, type JobField } from '../data/validation';
import { useT } from '../i18n';

const FIELD_ORDER: JobField[] = ['category', 'location', 'workDate', 'startTime', 'durationDays', 'workers', 'wage'];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card card--raised" style={{ padding: 0, gap: 0 }}>
      <h2 className="card__section-title" style={{ padding: '15px 16px' }}>
        {title}
      </h2>
      <div style={{ height: 1, background: 'var(--color-divider)' }} />
      <div className="stack" style={{ gap: 15, padding: 16 }}>
        {children}
      </div>
    </section>
  );
}

/** Job creation (FR-03): form, review step, publish confirmation (Figma "Job Posted — Farmer", 2:7). */
export function PostJob() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  const navigate = useNavigate();
  const today = todayIST(now());
  const initial = (): JobDraft => ({
    ...emptyJobDraft(),
    location: user.farmer?.location ?? null,
    workDate: addDays(today, 1),
  });
  const draft = useDraft<JobDraft>(`job-${user.id}`, initial);
  const d = draft.value;
  const [step, setStep] = useState<'edit' | 'review'>('edit');
  const [submitted, setSubmitted] = useState(false);
  const [posted, setPosted] = useState(false);
  const [busy, setBusy] = useState(false);

  const { errors, input } = validateJob(d, now());
  const shown = submitted ? errors : {};

  const dateOptions = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const iso = addDays(today, i);
        const weekday = new Intl.DateTimeFormat(lang === 'kn' ? 'kn-IN' : 'en-IN', { weekday: 'long', timeZone: 'UTC' }).format(
          new Date(`${iso}T00:00:00Z`),
        );
        return { value: iso, label: formatDate(iso, lang), hint: weekday };
      }),
    [today, lang],
  );
  const timeOptions = useMemo(
    () =>
      Array.from({ length: 27 }, (_, i) => {
        const mins = 5 * 60 + i * 30; // 05:00 to 18:00
        const v = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
        return { value: v, label: formatTime(v, lang) };
      }),
    [lang],
  );

  const toReview = () => {
    setSubmitted(true);
    if (!input) {
      const first = FIELD_ORDER.find((k) => errors[k]);
      if (first) document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] button`)?.focus();
      return;
    }
    setStep('review');
    window.scrollTo(0, 0);
  };

  const publish = () => {
    if (busy) return;
    setBusy(true);
    const res = createJob(d);
    setBusy(false);
    if (res.ok) {
      draft.clear();
      setPosted(true);
    } else {
      // Time may have moved past a cutoff while reviewing: go back and show the errors.
      setStep('edit');
    }
  };

  const postAnother = () => {
    draft.reset(initial());
    setPosted(false);
    setSubmitted(false);
    setStep('edit');
    window.scrollTo(0, 0);
  };

  if (step === 'review' && input) {
    return (
      <RoleScreen role="farmer" title={t('post.title')}>
        <div className="intro-panel">
          <h2 className="title-lg">{t('post.reviewTitle')}</h2>
          <p>{t('post.reviewSub')}</p>
        </div>
        <DetailsCard job={{ ...input, farmerName: user.farmer!.name }} />
        <button type="button" className="btn btn--primary btn--block btn--compact" onClick={publish} disabled={busy}>
          <Icon name="cloudUpload" size={20} />
          {busy ? t('post.publishing') : t('post.publish')}
        </button>
        <button type="button" className="btn btn--outline btn--block btn--compact" onClick={() => setStep('edit')}>
          {t('post.editDetails')}
        </button>
        {posted && (
          <Dialog title={t('post.postedTitle')} onClose={() => navigate('/farmer/jobs')}>
            <p className="dialog__body">{t('post.postedBody')}</p>
            <p className="text-sm" style={{ color: 'var(--demo-text)' }}>
              {t('post.postedDemo')}
            </p>
            <div className="dialog__actions">
              <button type="button" className="btn btn--primary btn--block btn--compact" onClick={() => navigate('/farmer/jobs')}>
                {t('post.viewMyJobs')}
              </button>
              <button type="button" className="btn btn--outline btn--block btn--compact" onClick={postAnother}>
                {t('post.postAnother')}
              </button>
            </div>
          </Dialog>
        )}
      </RoleScreen>
    );
  }

  return (
    <RoleScreen role="farmer" title={t('post.title')}>
      <form
        className="stack"
        style={{ gap: 16 }}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          toReview();
        }}
      >
        <Section title={t('post.workSection')}>
          <div data-field="category">
            <ToggleGroup
              legend={t('post.category')}
              options={WORK_CATEGORIES.map((c) => ({ value: c.id, label: label(c, lang) }))}
              value={d.category}
              onChange={(category) => draft.update({ category })}
              error={shown.category}
            />
          </div>
          <PickerField
            label={t('post.crop')}
            optional
            value={d.crop || 'none'}
            options={[{ value: 'none', label: t('post.cropNone') }, ...CROPS.map((c) => ({ value: c.id, label: label(c, lang) }))]}
            onChange={(crop) => draft.update({ crop: crop === 'none' ? '' : crop })}
            placeholder={t('post.cropPlaceholder')}
          />
        </Section>

        <Section title={t('post.locationSection')}>
          <div data-field="location">
            <LocationPicker
              label={t('post.village')}
              value={d.location}
              onChange={(location) => draft.update({ location })}
              error={shown.location}
            />
          </div>
        </Section>

        <Section title={t('post.scheduleSection')}>
          <div data-field="workDate">
            <PickerField
              label={t('post.date')}
              value={d.workDate}
              options={dateOptions}
              onChange={(workDate) => draft.update({ workDate })}
              placeholder={t('post.err.date')}
              error={shown.workDate}
            />
          </div>
          <div data-field="startTime">
            <PickerField
              label={t('post.startTime')}
              value={d.startTime}
              options={timeOptions}
              onChange={(startTime) => draft.update({ startTime })}
              placeholder={t('post.err.time')}
              hint="IST"
              error={shown.startTime}
            />
          </div>
          <div data-field="durationDays">
            <TextField
              label={t('post.duration')}
              value={d.durationDays}
              onChange={(durationDays) => draft.update({ durationDays: durationDays.replace(/\D/g, '') })}
              inputMode="numeric"
              maxLength={2}
              hint={
                input || (!errors.durationDays && !errors.workDate && d.workDate)
                  ? t('post.endsOn', { date: formatDate(addDays(d.workDate, Math.max(1, Number(d.durationDays) || 1) - 1), lang) })
                  : undefined
              }
              error={shown.durationDays}
            />
          </div>
        </Section>

        <Section title={t('post.paySection')}>
          <div data-field="workers">
            <TextField
              label={t('post.workers')}
              icon="users"
              value={d.workers}
              onChange={(workers) => draft.update({ workers: workers.replace(/\D/g, '') })}
              inputMode="numeric"
              maxLength={3}
              placeholder={t('post.workersPlaceholder')}
              error={shown.workers}
            />
          </div>
          <div data-field="wage">
            <TextField
              label={t('post.wage')}
              value={d.wage}
              onChange={(wage) => draft.update({ wage: wage.replace(/[^\d]/g, '') })}
              inputMode="numeric"
              maxLength={6}
              placeholder={t('profile.wagePlaceholder')}
              prefix={<span className="field__prefix">₹</span>}
              error={shown.wage}
            />
          </div>
          <ToggleGroup
            legend={t('post.wageUnit')}
            options={WAGE_UNITS.map((u) => ({ value: u, label: t(`unit.per.${u}`) }))}
            value={d.wageUnit}
            onChange={(wageUnit) => draft.update({ wageUnit: wageUnit as WageUnit })}
          />
          <div className="field">
            <label className="field__label" htmlFor="job-notes">
              {t('post.notes')} <span className="field__optional">{t('common.optional')}</span>
            </label>
            <textarea
              id="job-notes"
              className="field__control"
              style={{ padding: 12, minHeight: 88, resize: 'vertical', color: 'var(--color-text)', fontSize: 16 }}
              value={d.notes}
              maxLength={500}
              placeholder={t('post.notesPlaceholder')}
              onChange={(e) => draft.update({ notes: e.target.value })}
            />
          </div>
        </Section>

        {submitted && !input && (
          <p className="form-alert form-alert--error" role="alert">
            {t('profile.err.summary')}
          </p>
        )}
        <p className="field__hint">{t('post.draftSaved')}</p>
        <button type="submit" className="btn btn--primary btn--block btn--compact">
          {t('post.review')}
          <Icon name="arrowRight" size={19} />
        </button>
      </form>
    </RoleScreen>
  );
}
