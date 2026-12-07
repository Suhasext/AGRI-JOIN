import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { useDocumentLang, useT } from './i18n';
import { useEffect, type ReactNode } from 'react';
import type { Role } from './data/types';
import { RequireRole, RequireSession } from './routes';
import { FarmerJobDetail, MyJobs } from './screens/FarmerJobs';
import { FarmerHome, LabourerHome } from './screens/Homes';
import { BrowseJobs, JobDetails, MyApplications } from './screens/LabourerJobs';
import { PostJob } from './screens/PostJob';
import { ComingSoon, Me } from './screens/Me';
import { FarmerProfileSetup, LabourerProfileSetup } from './screens/ProfileSetup';
import { AccountEntry } from './screens/AccountEntry';
import { RoleSelect } from './screens/RoleSelect';
import { VerifyOtp } from './screens/VerifyOtp';
import { Welcome } from './screens/Welcome';

function NotFound() {
  const { t } = useT();
  return (
    <div className="screen">
      <main className="screen__body">
        <h1 className="title-lg">{t('notFound.title')}</h1>
        <Link to="/" className="btn btn--primary btn--block">
          {t('notFound.home')}
        </Link>
      </main>
    </div>
  );
}

const session = (el: ReactNode) => <RequireSession>{el}</RequireSession>;
const as = (role: Role, el: ReactNode) => <RequireRole role={role}>{el}</RequireRole>;

/** New screens start at the top, as on a fresh page load. */
function useScrollToTopOnNavigate() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
}

export function App() {
  useDocumentLang();
  useScrollToTopOnNavigate();
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/account/create" element={<AccountEntry mode="create" key="create" />} />
      <Route path="/account/sign-in" element={<AccountEntry mode="signIn" key="signIn" />} />
      <Route path="/account/verify" element={<VerifyOtp />} />
      <Route path="/role" element={session(<RoleSelect />)} />
      <Route path="/setup/farmer" element={session(<FarmerProfileSetup />)} />
      <Route path="/setup/labourer" element={session(<LabourerProfileSetup />)} />
      <Route path="/me" element={session(<Me />)} />
      <Route path="/farmer" element={as('farmer', <FarmerHome />)} />
      <Route path="/farmer/post" element={as('farmer', <PostJob />)} />
      <Route path="/farmer/jobs" element={as('farmer', <MyJobs />)} />
      <Route path="/farmer/jobs/:id" element={as('farmer', <FarmerJobDetail />)} />
      <Route path="/farmer/map" element={as('farmer', <ComingSoon role="farmer" feature="map" />)} />
      <Route path="/farmer/messages" element={as('farmer', <ComingSoon role="farmer" feature="messages" />)} />
      <Route path="/labourer" element={as('labourer', <LabourerHome />)} />
      <Route path="/labourer/jobs" element={as('labourer', <BrowseJobs />)} />
      <Route path="/labourer/jobs/:id" element={as('labourer', <JobDetails />)} />
      <Route path="/labourer/applications" element={as('labourer', <MyApplications />)} />
      <Route path="/labourer/map" element={as('labourer', <ComingSoon role="labourer" feature="map" />)} />
      <Route path="/labourer/messages" element={as('labourer', <ComingSoon role="labourer" feature="messages" />)} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
