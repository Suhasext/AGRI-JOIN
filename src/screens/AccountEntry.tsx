import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import logoSm from '../assets/agrijoin-logo-sm.webp';
import contours from '../assets/figma/field-contours.svg';
import flagIn from '../assets/figma/flag-in.svg';
import { TextField } from '../components/Field';
import { Icon } from '../components/Icon';
import { BackButton } from '../components/Layout';
import { requestOtp, setLanguage } from '../data/api';
import { getState, useAppState } from '../data/store';
import type { OtpMode } from '../data/types';
import { cleanName, normaliseMobile } from '../data/validation';
import { useT, type MessageKey } from '../i18n';
import { nextPath } from '../routes';

export function BrandBanner() {
  const { t } = useT();
  return (
    <div className="brand-banner">
      <img className="brand-banner__contours" src={contours} alt="" />
      <img className="brand-banner__logo" src={logoSm} alt={t('app.name')} width={112} height={112} />
      <p className="brand-banner__text">{t('account.bannerText')}</p>
    </div>
  );
}

/** Figma "Create Account" (2:3) and "Sign In" (2:4). Both continue to OTP verification. */
export function AccountEntry({ mode }: { mode: OtpMode }) {
  const state = useAppState();
  const { t } = useT();
  const navigate = useNavigate();
  const pending = state.otp?.mode === mode ? state.otp : null;
  const [name, setName] = useState(pending?.name ?? '');
  const [mobile, setMobile] = useState(pending?.mobile ?? '');
  const [errors, setErrors] = useState<{ name?: MessageKey; mobile?: MessageKey }>({});
  const [formError, setFormError] = useState<MessageKey | null>(null);

  if (state.session) return <Navigate to={nextPath(state)} replace />;

  const isCreate = mode === 'create';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!getState().langChosen) setLanguage(getState().lang);
    const digits = normaliseMobile(mobile);
    const nextErrors: typeof errors = {};
    if (isCreate && cleanName(name).length < 2) nextErrors.name = 'account.err.name';
    if (!/^[6-9]\d{9}$/.test(digits)) nextErrors.mobile = 'account.err.mobile';
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length) {
      document.getElementById(nextErrors.name ? 'full-name' : 'mobile')?.focus();
      return;
    }
    const res = requestOtp(mode, digits, name);
    if (!res.ok) {
      if (res.error === 'notRegistered') setFormError('account.err.notRegistered');
      else if (res.error === 'delivery') setFormError('otp.err.delivery');
      else setFormError('account.err.mobile');
      return;
    }
    navigate('/account/verify');
  };

  return (
    <div className="screen">
      <main className="screen__body screen__body--tight">
        <BackButton to="/" />
        <BrandBanner />

        <form className="card card--form" onSubmit={submit} noValidate>
          <nav className="segmented" aria-label={t('account.tabs')}>
            <Link to="/account/sign-in" className="segmented__tab" aria-current={!isCreate ? 'page' : undefined} replace>
              {t('welcome.signIn')}
            </Link>
            <Link to="/account/create" className="segmented__tab" aria-current={isCreate ? 'page' : undefined} replace>
              {t('welcome.create')}
            </Link>
          </nav>

          <div className="form-heading">
            <h1 className="title-lg">{t(isCreate ? 'account.createTitle' : 'account.signInTitle')}</h1>
            <p>{t(isCreate ? 'account.createSub' : 'account.signInSub')}</p>
          </div>

          {isCreate && (
            <TextField
              id="full-name"
              label={t('account.fullName')}
              icon="person"
              value={name}
              onChange={setName}
              placeholder={t('account.fullNamePlaceholder')}
              autoComplete="name"
              maxLength={60}
              error={errors.name}
            />
          )}

          <TextField
            id="mobile"
            label={t('account.mobile')}
            value={mobile}
            onChange={setMobile}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="99999 99999"
            maxLength={16}
            controlClassName="field__control--mobile"
            hint={t('account.mobileHint')}
            error={errors.mobile}
            prefix={
              <>
                <span className="field__prefix">
                  <img src={flagIn} alt="" width={17} height={12} />
                  <span aria-label={t('account.countryCode')}>+91</span>
                </span>
                <span className="field__divider" aria-hidden="true" />
              </>
            }
          />

          {formError && (
            <div className="form-alert form-alert--error" role="alert">
              {t(formError)}
              {formError === 'account.err.notRegistered' && (
                <>
                  {' '}
                  <Link to="/account/create" replace>
                    {t('account.createOne')}
                  </Link>
                </>
              )}
            </div>
          )}

          <button type="submit" className="btn btn--primary btn--block">
            {t(isCreate ? 'common.continue' : 'account.signInBtn')}
            <Icon name="arrowRight" size={19} />
          </button>

          <p className="text-body" style={{ textAlign: 'center', fontSize: 14 }}>
            <span className="text-muted">{t(isCreate ? 'account.haveAccount' : 'account.noAccount')} </span>
            <Link to={isCreate ? '/account/sign-in' : '/account/create'} replace style={{ fontWeight: 700, color: 'var(--farmer-primary)' }}>
              {t(isCreate ? 'account.signInLink' : 'account.createOne')}
            </Link>
          </p>

          <p className="terms">{t('account.terms')}</p>
        </form>
      </main>
    </div>
  );
}
