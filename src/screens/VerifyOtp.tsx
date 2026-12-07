import { useEffect, useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BackButton, DemoNote } from '../components/Layout';
import { resendOtp, verifyOtp } from '../data/api';
import { getState, now, useAppState } from '../data/store';
import { formatEpochTime } from '../data/time';
import { useT, type MessageKey } from '../i18n';
import { nextPath } from '../routes';
import { BrandBanner } from './AccountEntry';

/** OTP verification with incorrect, expired, locked, resend and number-correction states (FR-01). */
export function VerifyOtp() {
  const state = useAppState();
  const { t, lang } = useT();
  const navigate = useNavigate();
  const otp = state.otp;
  const [code, setCode] = useState('');
  const [error, setError] = useState<{ key: MessageKey; n?: number } | null>(null);
  const [info, setInfo] = useState<MessageKey | null>(null);
  const [clock, setClock] = useState(now());

  useEffect(() => {
    const id = window.setInterval(() => setClock(now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (state.session) return <Navigate to={nextPath(state)} replace />;
  if (!otp) return <Navigate to="/account/sign-in" replace />;

  const expired = clock >= otp.expiresAt;
  const locked = otp.attemptsLeft <= 0;
  const resendIn = Math.max(0, Math.ceil((otp.resendAvailableAt - clock) / 1000));
  const changeNumberPath = otp.mode === 'create' ? '/account/create' : '/account/sign-in';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setInfo(null);
    const res = verifyOtp(code.trim());
    if (res.ok) {
      navigate(nextPath(getState()), { replace: true });
      return;
    }
    const map: Record<string, MessageKey> = {
      format: 'otp.err.format',
      wrong: 'otp.err.wrong',
      expired: 'otp.err.expired',
      locked: 'otp.err.locked',
      noRequest: 'otp.err.noRequest',
    };
    setError({ key: map[res.error], n: res.detail });
    document.getElementById('otp-code')?.focus();
  };

  const resend = () => {
    const res = resendOtp();
    if (res.ok) {
      setCode('');
      setError(null);
      setInfo('otp.sent');
    } else if (res.error === 'delivery') {
      setError({ key: 'otp.err.delivery' });
    }
  };

  const statusError: MessageKey | null = expired ? 'otp.err.expired' : locked ? 'otp.err.locked' : null;
  const shownError = statusError ? { key: statusError } : error;

  return (
    <div className="screen">
      <main className="screen__body screen__body--tight">
        <BackButton to={changeNumberPath} />
        <BrandBanner />
        <form className="card card--form" onSubmit={submit} noValidate>
          <div className="form-heading">
            <h1 className="title-lg">{t('otp.title')}</h1>
            <p>{t('otp.sub', { mobile: `${otp.mobile.slice(0, 5)} ${otp.mobile.slice(5)}` })}</p>
          </div>

          <DemoNote>{t('otp.demoNote', { code: otp.code })}</DemoNote>

          <div className="field">
            <label className="field__label" htmlFor="otp-code">
              {t('otp.label')}
            </label>
            <input
              id="otp-code"
              className="otp-input"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              aria-invalid={shownError ? true : undefined}
              aria-describedby="otp-status"
              disabled={expired || locked}
            />
            <div id="otp-status" role="status" aria-live="polite">
              {shownError ? (
                <p className="field__error">{t(shownError.key, { n: shownError.n ?? 0 })}</p>
              ) : info ? (
                <p className="field__hint">{t(info)}</p>
              ) : (
                <p className="field__hint">{t('otp.expiresAt', { time: formatEpochTime(otp.expiresAt, lang) })}</p>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={expired || locked}>
            {t('otp.verify')}
          </button>

          <div className="row row--between" style={{ flexWrap: 'wrap' }}>
            <button type="button" className="link-btn" onClick={resend} disabled={resendIn > 0}>
              {resendIn > 0 ? t('otp.resendIn', { s: resendIn }) : t('otp.resend')}
            </button>
            <button
              type="button"
              className="link-btn"
              onClick={() => navigate(changeNumberPath, { replace: true })}
            >
              {t('otp.changeNumber')}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
