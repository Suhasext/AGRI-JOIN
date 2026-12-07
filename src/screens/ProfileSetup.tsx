import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChipGroup, TextField } from '../components/Field';
import { Icon } from '../components/Icon';
import { BackButton } from '../components/Layout';
import { LocationPicker } from '../components/LocationPicker';
import { PickerField } from '../components/Picker';
import { chooseRole, currentUser, saveFarmerProfile, saveLabourerProfile } from '../data/api';
import { CROPS, findPlace, label, SKILLS, STATES } from '../data/catalog';
import { getState, useAppState } from '../data/store';
import type { Lang, PlaceSelection, Role } from '../data/types';
import { useDraft } from '../data/useDraft';
import { validateFarmer, validateLabourer, type FarmerForm, type LabourerForm } from '../data/validation';
import { useT } from '../i18n';
import { homePath } from '../routes';

const options = (items: { id: string; en: string; kn: string }[], lang: Lang) =>
  items.map((i) => ({ value: i.id, label: label(i, lang) }));

/** District text follows a list pick unless the user has typed their own. */
function districtFor(sel: PlaceSelection, lang: Lang) {
  const place = findPlace(sel.placeId);
  return place ? label(place.district, lang) : '';
}

function focusFirstError(order: string[], errors: Record<string, unknown>) {
  const first = order.find((k) => errors[k]);
  if (first) document.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] button`)?.focus();
}

function useFinish(role: Role) {
  const navigate = useNavigate();
  return () => {
    if (getState().session?.activeRole !== role) chooseRole(role);
    navigate(homePath(role), { replace: true });
  };
}

function Intro({ role, editing }: { role: Role; editing: boolean }) {
  const { t } = useT();
  return (
    <div className="intro-panel">
      <h1 className="title-lg">{t(editing ? 'profile.editTitle' : 'profile.setupTitle')}</h1>
      <p>{t(role === 'farmer' ? 'profile.farmerSub' : 'profile.labourerSub')}</p>
    </div>
  );
}

/** Figma "Profile Setup — Farmer" (2:6). State uses a dropdown as required by PRD FR-02. */
export function FarmerProfileSetup() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  const [params] = useSearchParams();
  const editing = Boolean(user.farmer) || params.has('edit');
  const finish = useFinish('farmer');
  const p = user.farmer;
  const draft = useDraft<FarmerForm>(`farmer-profile-${user.id}`, () => ({
    name: p?.name ?? user.name,
    location: p?.location ?? null,
    district: p?.district ?? '',
    state: p?.state ?? 'KA',
    farmSize: p?.farmSizeAcres != null ? String(p.farmSizeAcres) : '',
    crops: p?.crops ?? [],
  }));
  const f = draft.value;
  const [submitted, setSubmitted] = useState(false);
  const { errors } = validateFarmer(f);
  const shown = submitted ? errors : {};

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) {
      focusFirstError(['name', 'location', 'district', 'state', 'farmSize', 'crops'], errors);
      return;
    }
    const res = saveFarmerProfile(f);
    if (res.ok) {
      draft.clear();
      finish();
    }
  };

  return (
    <div className="screen" data-role="farmer">
      <form className="screen__body" onSubmit={submit} noValidate>
        <BackButton to={editing ? undefined : '/role'} />
        <Intro role="farmer" editing={editing} />
        <div data-field="name">
          <TextField
            label={t('account.fullName')}
            icon="person"
            value={f.name}
            onChange={(name) => draft.update({ name })}
            autoComplete="name"
            maxLength={60}
            error={shown.name}
          />
        </div>
        <div data-field="location">
          <LocationPicker
            label={t('profile.farmLocation')}
            value={f.location}
            error={shown.location}
            onChange={(location) => draft.update({ location, district: districtFor(location, lang) || f.district })}
          />
        </div>
        <div data-field="district">
          <TextField
            label={t('profile.district')}
            icon="pin"
            value={f.district}
            onChange={(district) => draft.update({ district })}
            placeholder={t('profile.districtPlaceholder')}
            maxLength={40}
            error={shown.district}
          />
        </div>
        <div data-field="state">
          <PickerField
            label={t('profile.state')}
            value={f.state}
            options={options(STATES, lang)}
            onChange={(s) => draft.update({ state: s })}
            placeholder={t('profile.statePlaceholder')}
            error={shown.state}
          />
        </div>
        <div data-field="farmSize">
          <TextField
            label={t('profile.farmSize')}
            icon="measure"
            optional
            value={f.farmSize}
            onChange={(farmSize) => draft.update({ farmSize })}
            placeholder={t('profile.farmSizePlaceholder')}
            inputMode="decimal"
            maxLength={8}
            error={shown.farmSize}
          />
        </div>
        <div data-field="crops">
          <ChipGroup
            legend={t('profile.crops')}
            options={options(CROPS, lang)}
            selected={f.crops}
            onChange={(crops) => draft.update({ crops })}
            error={shown.crops}
          />
        </div>
        {submitted && Object.keys(errors).length > 0 && (
          <p className="form-alert form-alert--error" role="alert">
            {t('profile.err.summary')}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block">
          {t(editing ? 'profile.saveChanges' : 'profile.submit')}
          <Icon name="arrowRight" size={19} />
        </button>
      </form>
    </div>
  );
}

/** Figma "Profile Setup — Labourer" (2:8), plus experience and availability from PRD FR-02. */
export function LabourerProfileSetup() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t, lang } = useT();
  const [params] = useSearchParams();
  const editing = Boolean(user.labourer) || params.has('edit');
  const finish = useFinish('labourer');
  const p = user.labourer;
  const draft = useDraft<LabourerForm>(`labourer-profile-${user.id}`, () => ({
    name: p?.name ?? user.farmer?.name ?? user.name,
    location: p?.location ?? user.farmer?.location ?? null,
    district: p?.district ?? user.farmer?.district ?? '',
    state: p?.state ?? user.farmer?.state ?? 'KA',
    skills: p?.skills ?? [],
    experience: p?.experienceYears != null ? String(p.experienceYears) : '',
    wage: p?.expectedWage != null ? String(p.expectedWage) : '',
    available: p?.available ?? true,
  }));
  const f = draft.value;
  const [submitted, setSubmitted] = useState(false);
  const { errors } = validateLabourer(f);
  const shown = submitted ? errors : {};

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) {
      focusFirstError(['name', 'location', 'district', 'state', 'skills', 'experience', 'wage'], errors);
      return;
    }
    const res = saveLabourerProfile(f);
    if (res.ok) {
      draft.clear();
      finish();
    }
  };

  return (
    <div className="screen" data-role="labourer">
      <form className="screen__body" onSubmit={submit} noValidate>
        <BackButton to={editing ? undefined : '/role'} />
        <Intro role="labourer" editing={editing} />
        <div data-field="name">
          <TextField
            label={t('account.fullName')}
            icon="person"
            value={f.name}
            onChange={(name) => draft.update({ name })}
            autoComplete="name"
            maxLength={60}
            error={shown.name}
          />
        </div>
        <div data-field="location">
          <LocationPicker
            label={t('profile.workLocation')}
            value={f.location}
            error={shown.location}
            onChange={(location) => draft.update({ location, district: districtFor(location, lang) || f.district })}
          />
        </div>
        <div data-field="district">
          <TextField
            label={t('profile.district')}
            icon="pin"
            value={f.district}
            onChange={(district) => draft.update({ district })}
            placeholder={t('profile.districtPlaceholder')}
            maxLength={40}
            error={shown.district}
          />
        </div>
        <div data-field="state">
          <PickerField
            label={t('profile.state')}
            value={f.state}
            options={options(STATES, lang)}
            onChange={(s) => draft.update({ state: s })}
            placeholder={t('profile.statePlaceholder')}
            error={shown.state}
          />
        </div>
        <div data-field="skills">
          <ChipGroup
            legend={t('profile.skills')}
            options={options(SKILLS, lang)}
            selected={f.skills}
            onChange={(skills) => draft.update({ skills })}
            error={shown.skills}
          />
        </div>
        <div className="field-row">
          <div data-field="experience">
            <TextField
              label={t('profile.experience')}
              optional
              value={f.experience}
              onChange={(experience) => draft.update({ experience })}
              placeholder={t('profile.experiencePlaceholder')}
              inputMode="numeric"
              maxLength={2}
              error={shown.experience}
            />
          </div>
          <div data-field="wage">
            <TextField
              label={t('profile.wage')}
              optional
              value={f.wage}
              onChange={(wage) => draft.update({ wage })}
              placeholder={t('profile.wagePlaceholder')}
              inputMode="numeric"
              maxLength={6}
              prefix={<span className="field__prefix">₹</span>}
              error={shown.wage}
            />
          </div>
        </div>
        <div className="card">
          <div className="switch-row">
            <div className="stack" style={{ gap: 2 }}>
              <span className="field__label" id="availability-label">
                {t('profile.availability')}
              </span>
              <span className="field__hint" id="availability-hint">
                {t('profile.availabilityHint')}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              className="switch"
              aria-checked={f.available}
              aria-labelledby="availability-label"
              aria-describedby="availability-hint"
              onClick={() => draft.update({ available: !f.available })}
            />
          </div>
        </div>
        {submitted && Object.keys(errors).length > 0 && (
          <p className="form-alert form-alert--error" role="alert">
            {t('profile.err.summary')}
          </p>
        )}
        <button type="submit" className="btn btn--primary btn--block">
          {t(editing ? 'profile.saveChanges' : 'profile.submit')}
          <Icon name="arrowRight" size={19} />
        </button>
      </form>
    </div>
  );
}
