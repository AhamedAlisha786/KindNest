import Home from './Home'
import Needs from './Needs';
import ParticularNeed from './ParticularNeed';
import Login from './Login';
import OrphanageRegistration from './OrphanageRegistration';
import DonorRegistration from './DonorRegistration';
import DonorDashboard from './DonorDashboard';
import Donor from './Donor';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import SANCTUARIES from './OrphanageList';
import AccountRecovery from './AccountRecovery';
import HowITworks from './HowITworks';
import AdminLoginPage from './AdminLoginPage';
import OAuthCallback from './OAuthCallback';
import AdminVerfication from './AdminVerfication';
import PublicSanctuaryProfile from './PublicSanctuaryProfile';
import DonorMessages from './DonorMessages';
import OrphanageProfile from './OrphanageProfile';
import Impact from './Impact';
import DonationSuccess from './DonationSuccess';
import { useAuth } from './ContextApi/AuthContext';

const roleHomePaths = {
  DONOR: '/donor-dashboard',
  ORPHANAGE: '/orphanagePortal',
  ADMIN: '/admin-verification',
};

function RequireRole({ roles }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    const loginPath = roles.includes('ADMIN') ? '/admin-login' : '/login';
    return <Navigate to={loginPath} replace state={{ from: location }} />;
  }

  if (!roles.includes(role)) {
    return <Navigate to={roleHomePaths[role] || '/'} replace />;
  }

  return <Outlet />;
}

const App = () => {
  return (
    <div>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/needs" element={<Needs />} />
          <Route path="/needs/:needId" element={<ParticularNeed />} />
          <Route path="/login" element={<Login />} />
          <Route path="/oauth/callback" element={<OAuthCallback />} />
          <Route path="/orphanage-registration" element={<OrphanageRegistration />} />
          <Route path="/donor-registration" element={<DonorRegistration />} />
          <Route path="/sanctuaries" element={<SANCTUARIES />} />
          <Route path="/account-recovery" element={<AccountRecovery />} />
          <Route path='/how-it-works' element={<HowITworks />} />
          <Route path="/admin-login" element={<AdminLoginPage />} />
          <Route path="/sanctuary-profile" element={<Navigate to="/sanctuaries" replace />} />
          <Route path="/sanctuary-profile/:id" element={<PublicSanctuaryProfile />} />
          <Route element={<RequireRole roles={['DONOR']} />}>
            <Route path="/donor-dashboard" element={<Donor />} />
            <Route path="/donation-success" element={<DonationSuccess />} />
            <Route path="/donor-messages" element={<DonorMessages mode="donor" />} />
            <Route path="/donor-messages/conversation" element={<DonorMessages mode="donor" />} />
          </Route>
          <Route element={<RequireRole roles={['ORPHANAGE']} />}>
            <Route path="/orphanagePortal" element={<DonorDashboard />} />
            <Route path="/orphanagePortal/audit-compliance" element={<DonorDashboard initialPage="Audit & Compliance" />} />
            <Route path="/orphanagePortal/messages" element={<DonorDashboard initialPage="Donor Messages" />} />
            <Route path="/orphanage-profile" element={<OrphanageProfile />} />
            <Route path="/impact" element={<Impact />} />
          </Route>
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="/admin-verification" element={<AdminVerfication />} />
          </Route>
        </Routes>
    </div>
  )
}

export default App

