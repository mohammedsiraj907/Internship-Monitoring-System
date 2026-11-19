import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import MentorDashboard from './pages/MentorDashboard';
import InternDashboard from './pages/InternDashboard';
import MyInterns from './pages/MyInterns';
import MentorTasks from './pages/MentorTasks';
import MentorMeetings from './pages/MentorMeetings';
import MentorFeedback from './pages/MentorFeedback';
import MyMentor from './pages/MyMentor';
import Progress from './pages/Progress';
import MyTasks from './pages/MyTasks';
import Meetings from './pages/Meetings';
import Feedback from './pages/Feedback';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import './index.css';

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'Admin') return <Navigate to="/admin/dashboard" />;
  if (user.role === 'Mentor') return <Navigate to="/mentor/dashboard" />;
  return <Navigate to="/intern/dashboard" />;
};

const MentorLayout = () => {
  return (
    <div className="dashboard-layout fade-in">
      <Navbar />
      <Sidebar role="Mentor" />
      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
};

const InternLayout = () => {
  return (
    <div className="dashboard-layout fade-in">
      <Navbar />
      <Sidebar role="Intern" />
      <main className="dashboard-main">
        <Outlet />
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/403" element={<Unauthorized />} />
            <Route path="/" element={<Home />} />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/*" element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />

            {/* Mentor Routes */}
            <Route path="/mentor" element={
              <ProtectedRoute allowedRoles={['Mentor']}>
                <MentorLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/mentor/dashboard" replace />} />
              <Route path="dashboard" element={<MentorDashboard />} />
              <Route path="interns" element={<MyInterns />} />
              <Route path="tasks" element={<MentorTasks />} />
              <Route path="meetings" element={<MentorMeetings />} />
              <Route path="feedback" element={<MentorFeedback />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Intern Routes */}
            <Route path="/intern" element={
              <ProtectedRoute allowedRoles={['Intern']}>
                <InternLayout />
              </ProtectedRoute>
            }>
              <Route index element={<Navigate to="/intern/dashboard" replace />} />
              <Route path="dashboard" element={<InternDashboard />} />
              <Route path="tasks" element={<MyTasks />} />
              <Route path="mentor" element={<MyMentor />} />
              <Route path="progress" element={<Progress />} />
              <Route path="feedback" element={<Feedback />} />
              <Route path="meetings" element={<Meetings />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
