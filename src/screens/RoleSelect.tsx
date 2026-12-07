import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import leafSrc from '../assets/figma/leaf.svg';
import toolsSrc from '../assets/figma/tools.svg';
import { Icon } from '../components/Icon';
import { chooseRole, currentUser, hasProfile } from '../data/api';
import { getState, useAppState } from '../data/store';
import type { Role } from '../data/types';
import { useT, type MessageKey } from '../i18n';
import { nextPath } from '../routes';

const CARDS: { role: Role; icon: 'leaf' | 'tools'; name: MessageKey; desc: MessageKey; caps: MessageKey[] }[] = [
  { role: 'farmer', icon: 'leaf', name: 'role.farmer', desc: 'role.farmerDesc', caps: ['role.farmerCap1', 'role.farmerCap2'] },
  {
    role: 'labourer',
    icon: 'tools',
    name: 'role.labourer',
    desc: 'role.labourerDesc',
    caps: ['role.labourerCap1', 'role.labourerCap2'],
  },
];

/** Figma "Role Selection" (2:5). Also used later to add or switch roles. */
export function RoleSelect() {
  const state = useAppState();
  const user = currentUser(state);
  const { t } = useT();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role | null>(state.session?.activeRole ?? user?.lastRole ?? null);

  const go = () => {
    if (!role) return;
    chooseRole(role);
    navigate(nextPath(getState()));
  };

  return (
    <div className="screen" data-role={role ?? 'farmer'}>
      <main className="screen__body" style={{ gap: 17, paddingTop: 27 }}>
        <div className="stack" style={{ gap: 7, paddingBottom: 3 }}>
          <h1 className="title-xl">{t('role.title')}</h1>
          <p className="text-body text-muted">{t('role.sub')}</p>
        </div>

        <div className="stack" role="group" aria-label={t('role.title')} style={{ gap: 17 }}>
          {CARDS.map((c) => (
            <button
              key={c.role}
              type="button"
              className={`role-card role-card--${c.role}`}
              aria-pressed={role === c.role}
              aria-labelledby={`role-${c.role}-name`}
              aria-describedby={`role-${c.role}-desc role-${c.role}-status`}
              onClick={() => setRole(c.role)}
            >
              <span className="role-card__heading">
                <span className="role-card__badge">
                  <img
                    src={c.icon === 'leaf' ? leafSrc : toolsSrc}
                    alt=""
                    width={29}
                    height={29}
                  />
                </span>
                <span className="stack" style={{ gap: 3 }}>
                  <span className="role-card__name" id={`role-${c.role}-name`}>{t(c.name)}</span>
                  <span className="role-card__desc" id={`role-${c.role}-desc`}>{t(c.desc)}</span>
                </span>
              </span>
              <span className="role-card__caps">
                {c.caps.map((cap) => (
                  <span className="row" key={cap}>
                    <span className="cap-check" aria-hidden="true">
                      <Icon name="check" size={9} style={{ color: '#fff' }} />
                    </span>
                    {t(cap)}
                  </span>
                ))}
                {user && (
                  <span className="role-card__status" id={`role-${c.role}-status`}>
                    {t(hasProfile(user, c.role) ? 'role.profileReady' : 'role.profileNeeded')}
                  </span>
                )}
              </span>
              <span className="role-card__selected" aria-hidden="true">
                <Icon name="check" size={16} style={{ color: '#fff' }} />
              </span>
            </button>
          ))}
        </div>

        <div style={{ paddingTop: 11 }}>
          <button type="button" className="btn btn--primary btn--block" onClick={go} disabled={!role}>
            {role ? t('role.continueAs', { role: t(role === 'farmer' ? 'role.farmer' : 'role.labourer') }) : t('role.chooseFirst')}
            <Icon name="arrowRight" size={19} />
          </button>
        </div>
      </main>
    </div>
  );
}
