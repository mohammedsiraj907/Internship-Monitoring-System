import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContextValue';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  Link2, 
  CheckSquare, 
  MessageSquare, 
  Calendar, 
  LogOut,
  GraduationCap,
  TrendingUp,
  KeyRound
} from 'lucide-react';

const Sidebar = ({ role }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const adminLinks = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/mentors', icon: Users, label: 'Mentors' },
    { path: '/admin/interns', icon: GraduationCap, label: 'Interns' },
    { path: '/admin/assignments', icon: Link2, label: 'Assignments' },
    { path: '/admin/tasks', icon: CheckSquare, label: 'Tasks' },
    { path: '/admin/feedback', icon: MessageSquare, label: 'Feedback' },
    { path: '/admin/meetings', icon: Calendar, label: 'Meetings' },
    { path: '/admin/reports', icon: TrendingUp, label: 'Reports & Analytics' },
  ];

  const mentorLinks = [
    { path: '/mentor/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/mentor/interns', icon: GraduationCap, label: 'My Interns' },
    { path: '/mentor/tasks', icon: CheckSquare, label: 'Tasks' },
    { path: '/mentor/meetings', icon: Calendar, label: 'Meetings' },
    { path: '/mentor/feedback', icon: MessageSquare, label: 'Feedback' },
  ];

  const internLinks = [
    { path: '/intern/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/intern/tasks', icon: CheckSquare, label: 'My Tasks' },
    { path: '/intern/mentor', icon: UserCheck, label: 'My Mentor' },
    { path: '/intern/progress', icon: GraduationCap, label: 'Progress' },
    { path: '/intern/feedback', icon: MessageSquare, label: 'Feedback' },
    { path: '/intern/meetings', icon: Calendar, label: 'Meetings' },
  ];

  const links = [
    ...(role === 'Admin' ? adminLinks : role === 'Mentor' ? mentorLinks : internLinks),
    { path: '/reset-password', icon: KeyRound, label: 'Change Password' }
  ];
  const roleColor = role === 'Admin' ? 'var(--primary-royal)' : role === 'Mentor' ? '#8B5CF6' : 'var(--accent-cyan)';

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo-container">
          <div className="sidebar-logo">
            <span className="logo-text">MentorTrack</span>
          </div>
          <div className="sidebar-role-badge" style={{ background: `${roleColor}25`, borderColor: roleColor, color: roleColor }}>
            {role}
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon className="sidebar-link-icon" size={18} />
              <span className="sidebar-link-label">{link.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {getInitials(user?.name)}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user?.name || 'User'}</span>
            <span className="sidebar-user-email">{user?.email || ''}</span>
          </div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout} id="logout-btn">
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
