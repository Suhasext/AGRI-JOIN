import flagEn from '../assets/figma/flag-en.svg';
import { setLanguage } from '../data/api';
import type { Lang } from '../data/types';
import { useT } from '../i18n';

/**
 * Header language switch. The Figma design shows an "EN ⌄" dropdown; with only two
 * languages a two-button toggle is used instead so both choices are always visible
 * and switching takes one tap.
 */
export function LanguageMenu() {
  const { t, lang } = useT();
  const options: { id: Lang; text: string }[] = [
    { id: 'en', text: 'EN' },
    { id: 'kn', text: 'ಕನ್ನಡ' },
  ];
  return (
    <div className="lang-toggle" role="group" aria-label={t('lang.label')}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          lang={o.id}
          className="lang-toggle__btn"
          aria-pressed={lang === o.id}
          aria-label={o.id === 'en' ? 'English' : 'ಕನ್ನಡ (Kannada)'}
          onClick={() => setLanguage(o.id)}
        >
          {o.id === 'en' && <img src={flagEn} alt="" width={17} height={12} />}
          {o.text}
        </button>
      ))}
    </div>
  );
}
