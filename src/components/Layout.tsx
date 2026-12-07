import { useEffect, useRef, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import type { Role } from '../data/types';
import { useT, type MessageKey } from '../i18n';
import { Icon, type IconName } from './Icon';
import { Modal } from './Modal';

/** Back button from the account screens (white pill with arrow). */
export function BackButton({ to }: { to?: string }) {
  const { t } = useT();
  const navigate = useNavigate();
  return (
    <button type="button" className="back-btn" onClick={() => (to ? navigate(to) : navigate(-1))}>
      <Icon name="back" size={20} />
      {t('common.back')}
    </button>
  );
}

/** White app header with title and Profile shortcut (Post Job / Browse Jobs screens). */
export function AppHeader({ title, showProfile = true }: { title: string; showProfile?: boolean }) {
  const { t } = useT();
  return (
    <header className="app-header">
      <h1 className="app-header__title">{title}</h1>
      {showProfile && (
        <Link to="/me" className="profile-shortcut">
          <Icon name="user" size={17} />
          {t('common.profile')}
        </Link>
      )}
    </header>
  );
}

const NAV: Record<Role, { to: string; icon: IconName; label: MessageKey; end?: boolean }[]> = {
  farmer: [
    { to: '/farmer', icon: 'home', label: 'nav.home', end: true },
    { to: '/farmer/jobs', icon: 'list', label: 'nav.myJobs' },
    { to: '/farmer/map', icon: 'map', label: 'nav.map' },
    { to: '/farmer/post', icon: 'plus', label: 'nav.postJob' },
    { to: '/farmer/messages', icon: 'chat', label: 'nav.messages' },
  ],
  labourer: [
    { to: '/labourer', icon: 'home', label: 'nav.home', end: true },
    { to: '/labourer/jobs', icon: 'search', label: 'nav.browse' },
    { to: '/labourer/map', icon: 'map', label: 'nav.map' },
    { to: '/labourer/applications', icon: 'doc', label: 'nav.applied' },
    { to: '/labourer/messages', icon: 'chat', label: 'nav.messages' },
  ],
};

export function BottomNav({ role }: { role: Role }) {
  const { t } = useT();
  return (
    <nav className="bottom-nav" aria-label={t('nav.main')}>
      <ul>
        {NAV[role].map((item) => (
          <li key={item.to}>
            <NavLink to={item.to} end={item.end}>
              <Icon name={item.icon} size={23} />
              <span>{t(item.label)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Role-themed screen wrapper with header, scrollable body and bottom navigation. */
export function RoleScreen({ role, title, children }: { role: Role; title: string; children: ReactNode }) {
  return (
    <div className="screen" data-role={role}>
      <AppHeader title={title} />
      <main className="screen__body screen__body--with-nav">{children}</main>
      <BottomNav role={role} />
    </div>
  );
}

interface DialogProps {
  title: string;
  children: ReactNode;
  icon?: IconName;
  onClose?: () => void;
}

/** Modal confirmation dialog (Job posted design). Focus moves to the first action. */
export function Dialog({ title, children, icon = 'check', onClose }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button, a')?.focus();
  }, []);
  return (
    <Modal onEscape={onClose}>
      <div className="dialog-backdrop">
        <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" ref={ref}>
          <div className="dialog__badge">
            <Icon name={icon} size={27} />
          </div>
          <h2 className="dialog__title" id="dialog-title">
            {title}
          </h2>
          {children}
        </div>
      </div>
    </Modal>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  const { t } = useT();
  return (
    <p className="demo-note">
      <strong>{t('common.demo')}</strong>
      <span>{children}</span>
    </p>
  );
}
