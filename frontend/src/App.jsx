import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { AppLayout } from './components/Layout';
import { Button, Spinner } from './components/ui';
import { AuthPage, ForgotPasswordPage, LandingPage, ResetPasswordPage } from './pages/PublicPages';
import {
  AnalyticsPage, ApplicationsPage, CompaniesPage, DashboardPage, JobsPage,
  NotificationsPage, PlacementOfficersPage, PracticePage, ProfilePage, ResumePage, StudentsPage
} from './pages/WorkspacePages';
import { Link } from 'react-router-dom';

function LoadingScreen() {
  return <div className="grid min-h-screen place-items-center bg-canvas"><Spinner className="size-7 text-primary" /></div>;
}

function RequireAuth({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/app" replace />;
  return children;
}

function NotFound() {
  return <div className="grid min-h-screen place-items-center bg-canvas p-6 text-center"><div><p className="text-sm font-bold uppercase tracking-wider text-primary">404 · Page not found</p><h1 className="mt-3 text-3xl font-bold text-ink">This path took a detour.</h1><p className="mt-2 text-sm text-muted">Let’s get you back to a useful next step.</p><Link to="/"><Button className="mt-5">Back to home</Button></Link></div></div>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
    <Route path="/app" element={<RequireAuth><AppLayout /></RequireAuth>}>
      <Route index element={<DashboardPage />} />
      <Route path="jobs" element={<JobsPage />} />
      <Route path="applications" element={<ApplicationsPage />} />
      <Route path="resume" element={<RequireAuth roles={['student']}><ResumePage /></RequireAuth>} />
      <Route path="practice" element={<PracticePage />} />
      <Route path="notifications" element={<NotificationsPage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="companies" element={<RequireAuth roles={['placement_officer', 'admin']}><CompaniesPage /></RequireAuth>} />
      <Route path="students" element={<RequireAuth roles={['placement_officer', 'admin']}><StudentsPage /></RequireAuth>} />
      <Route path="analytics" element={<RequireAuth roles={['placement_officer', 'admin']}><AnalyticsPage /></RequireAuth>} />
      <Route path="officers" element={<RequireAuth roles={['admin']}><PlacementOfficersPage /></RequireAuth>} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
