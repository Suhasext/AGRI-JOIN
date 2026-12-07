import { Link, useNavigate } from 'react-router-dom';
import { LanguageMenu } from '../components/LanguageMenu';
import { BackButton, RoleScreen } from '../components/Layout';
import { Icon } from '../components/Icon';
import { chooseRole, currentUser, hasProfile, resetDemoData, signOut } from '../data/api';
import { getState, useAppState } from '../data/store';
import type { Role } from '../data/types';
import { useT } from '../i18n';
import { homePath, nextPath, setupPath } from '../routes';

/** Settings: language, role switch / add role, edit profile, sign out (PRD screen inventory "Settings"). */
export function Me() {
  const state = useAppState();
  const user = currentUser(state)!;
  const { t } = useT();
  const navigate = useNavigate();
  const active = state.session?.activeRole ?? null;
  const roleName = (r: Role) => t(r === 'farmer' ? 'role.farmer' : 'role.labourer');
  const other: Role = active === 'farmer' ? 'labourer' : 'farmer';

  const switchTo = (r: Role) => {
    chooseRole(r);
    navigate(hasProfile(user, r) ? homePath(r) : setupPath(r));
  };

  return (
    <div className="screen" data-role={active ?? 'farmer'}>
      <main className="screen__body">
        <BackButton to={nextPath(state)} />
        <h1 className="title-lg">{t('me.title')}</h1>

        <section className="card">
          <p className="person__name">{user.name}</p>
          <dl className="detail-rows">
            <div className="detail-row">
              <dt>{t('me.mobile')}</dt>
              <dd>+91 {user.mobile.slice(0, 5)} {user.mobile.slice(5)}</dd>
            </div>
            <div className="detail-row">
              <dt>{t('me.activeRole')}</dt>
              <dd>{active ? roleName(active) : '—'}</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <div className="switch-row">
            <span className="field__label">{t('lang.label')}</span>
            <LanguageMenu />
          </div>
        </section>

        <section className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
          <ul className="settings-list">
            {active && hasProfile(user, active) && (
              <li>
                <Link className="settings-item" to={`${setupPath(active)}?edit=1`}>
                  {t('me.editProfile', { role: roleName(active) })}
                  <Icon name="arrowRight" size={18} />
                </Link>
              </li>
            )}
            <li>
              <button type="button" className="settings-item" onClick={() => switchTo(other)}>
                {hasProfile(user, other) ? t('me.switchTo', { role: roleName(other) }) : t('me.addRole', { role: roleName(other) })}
                <Icon name="arrowRight" size={18} />
              </button>
            </li>
            <li>
              <button
                type="button"
                className="settings-item"
                onClick={() => {
                  signOut();
                  navigate('/', { replace: true });
                }}
              >
                {t('me.signOut')}
              </button>
            </li>
            <li>
              <button
                type="button"
                className="settings-item settings-item--danger"
                onClick={() => {
                  if (window.confirm(t('me.resetConfirm'))) {
                    resetDemoData();
                    navigate(nextPath(getState()), { replace: true });
                  }
                }}
              >
                {t('me.resetDemo')}
              </button>
            </li>
          </ul>
        </section>

        <p className="field__hint">{t('me.support')}</p>
      </main>
    </div>
  );
}

export function ComingSoon({ role, feature }: { role: Role; feature: 'map' | 'messages' }) {
  const { t } = useT();
  return (
    <RoleScreen role={role} title={t(feature === 'map' ? 'nav.map' : 'nav.messages')}>
      <div className="empty-state">
        <Icon name={feature === 'map' ? 'map' : 'chat'} size={32} />
        <h2 className="title-md">{t('soon.title')}</h2>
        <p>{t(feature === 'map' ? 'soon.map' : 'soon.messages')}</p>
        <Link to={homePath(role)} className="btn btn--primary btn--block">
          {t('soon.back')}
        </Link>
      </div>
    </RoleScreen>
  );
}