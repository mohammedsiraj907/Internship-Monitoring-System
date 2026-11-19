import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import { 
  Mail, 
  Lock, 
  User, 
  TrendingUp, 
  Users, 
  CheckSquare,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';
import DotGrid from '../components/landing/DotGrid';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Intern');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await loginUser({ email, password, role });
      const { token, user } = res.data;
      
      login(token, { ...user, role: user.role || role });
      localStorage.setItem('loggedInUser', JSON.stringify({ ...user, role: user.role || role }));

      const userRole = user.role || role;
      if (userRole === 'Admin') navigate('/admin/dashboard');
      else if (userRole === 'Mentor') navigate('/mentor/dashboard');
      else navigate('/intern/dashboard');
    } catch (err) {
      const isNetworkError = !err.response;

      if (isNetworkError) {
        setError('Cannot connect to server. Please try again later.');
      } else {
        setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page fade-in relative">
      {/* Interactive Dot Grid Background */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-25">
        <DotGrid
          dotSize={6}
          gap={22}
          baseColor="#cbd5e1"
          activeColor="#3b82f6"
          proximity={120}
          shockRadius={200}
          shockStrength={4.5}
          resistance={750}
          returnDuration={1.5}
        />
      </div>

      <div className="login-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      <div className="login-container">
        <div className="login-left">
          <div className="login-brand">
            <h1>MentorTrack</h1>
            <p className="brand-subtitle">Intern Mentorship & Tracking Platform</p>
          </div>
          <div className="login-features">
            <div className="feature-item">
              <div className="feature-icon">
                <TrendingUp size={20} color="#06B6D4" />
              </div>
              <div>
                <h4>Track Progress</h4>
                <p>Monitor intern growth in real-time</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <Users size={20} color="#06B6D4" />
              </div>
              <div>
                <h4>Mentor Matching</h4>
                <p>Smart mentor-intern assignments</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <CheckSquare size={20} color="#06B6D4" />
              </div>
              <div>
                <h4>Task Management</h4>
                <p>Organize and track all tasks</p>
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-card">
            <div className="login-card-header">
              <h2>Welcome Back</h2>
              <p>Sign in to your account</p>
            </div>

            {error && (
              <div className="login-error" id="login-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" size={18} />
                  <input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label htmlFor="password" style={{ margin: 0 }}>Password</label>
                  <Link to="/reset-password" style={{ fontSize: '12px', color: 'var(--primary-royal)', textDecoration: 'none', fontWeight: 500 }}>
                    Forgot Password?
                  </Link>
                </div>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="role">Sign in as</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={18} />
                  <select
                    id="role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Mentor">Mentor</option>
                    <option value="Intern">Intern</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="login-btn"
                id="login-btn"
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-loader"></span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="auth-switch">
              <p>Don't have an account? <Link to="/register" className="auth-switch-link">Create Account</Link></p>
            </div>

            <div className="login-footer">
              <p>MentorTrack © 2026</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
