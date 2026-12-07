import { Link, Navigate } from 'react-router-dom';
import logo from '../assets/agrijoin-logo.webp';
import brandLeaf from '../assets/figma/brand-leaf.svg';
import { LanguageMenu } from '../components/LanguageMenu';
import { DemoNote } from '../components/Layout';
import { Icon } from '../components/Icon';
import { setLanguage } from '../data/api';
import { useAppState } from '../data/store';
import type { Lang } from '../data/types';
import { useT } from '../i18n';
import { nextPath } from '../routes';

/** Figma "Welcome" (2:2) plus a first-launch language choice. */
export function Welcome() {
  const state = useAppState();
  const { t, lang } = useT();

  if (state.session) return <Navigate to={nextPath(state)} replace />;

  const confirmLang = () => {
    if (!state.langChosen) setLanguage(lang);
  };

  return (
    <div className="screen">
      <main className="screen__body" style={{ gap: 23, paddingTop: 24 }}>
        <div className="welcome-header">
          <div className="brand-symbol">
            <img src={brandLeaf} alt="" width={22} height={20} />
          </div>
          <LanguageMenu />
        </div>

        <div className="logo-panel">
          <img src={logo} alt={t('welcome.logoAlt')} width={247} height={247} />
        </div>

        <div className="stack" style={{ gap: 8 }}>
          <h1 className="welcome-headline">
            <span style={{ display: 'block' }}>{t('welcome.headline1')}</span>
            <span style={{ display: 'block' }}>{t('welcome.headline2')}</span>
          </h1>
          <p className="tagline">{t('app.tagline')}</p>
        </div>

        {!state.langChosen && (
          <div className="field">
            <p className="field__label" id="lang-choice-label">
              {t('lang.choose')}
            </p>
            <div className="lang-choice" role="group" aria-labelledby="lang-choice-label">
              {(['en', 'kn'] as Lang[]).map((l) => (
                <button
                  type="button"
                  className="lang-card"
                  key={l}
                  lang={l}
                  aria-pressed={lang === l}
                  onClick={() => setLanguage(l, false)}
                >
                  <span className="lang-card__name">{l === 'en' ? 'English' : 'ಕನ್ನಡ'}</span>
                  <span className="lang-card__sub">{l === 'en' ? 'ಇಂಗ್ಲಿಷ್' : 'Kannada'}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="stack" style={{ paddingTop: 4 }}>
          <Link to="/account/create" className="btn btn--primary btn--block" onClick={confirmLang}>
            {t('welcome.create')}
            <Icon name="arrowRight" size={19} />
          </Link>
          <Link to="/account/sign-in" className="btn btn--outline btn--block" onClick={confirmLang}>
            {t('welcome.signIn')}
          </Link>
        </div>

        <DemoNote>{t('welcome.pilotNote')}</DemoNote>
      </main>
    </div>
  );
}
