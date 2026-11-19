import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../services/api';
import {
  Mail,
  Lock,
  User,
  Compass,
  TrendingUp,
  Users,
  CheckSquare,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  UserPlus
} from 'lucide-react';
import DotGrid from '../components/landing/DotGrid';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Intern');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await registerUser({ name, email, password, role });
      const { token, user } = res.data;

      login(token, { ...user, role: user.role || role });
      localStorage.setItem('loggedInUser', JSON.stringify({ ...user, role: user.role || role }));

      const userRole = user.role || role;
      if (userRole === 'Admin') navigate('/admin/dashboard');
      else if (userRole === 'Mentor') navigate('/mentor/dashboard');
      else navigate('/intern/dashboard');
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to server. Please try again later.');
      } else {
        setError(err.response?.data?.message || 'Registration failed. Please try again.');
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
            <div className="brand-icon">
              <Compass size={48} color="#06B6D4" />
            </div>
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
              <h2>Create Account</h2>
              <p>Register to get started</p>
            </div>

            {error && (
              <div className="login-error" id="register-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <div className="input-wrapper">
                  <UserPlus className="input-icon" size={18} />
                  <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-email">Email Address</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" size={18} />
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-password">Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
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
                <label htmlFor="confirm-password">Confirm Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-role">Register as</label>
                <div className="input-wrapper">
                  <User className="input-icon" size={18} />
                  <select
                    id="reg-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="Intern">Intern</option>
                    <option value="Mentor">Mentor</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="login-btn"
                id="register-btn"
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-loader"></span>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="auth-switch">
              <p>Already have an account? <Link to="/login" className="auth-switch-link">Sign In</Link></p>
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

export default Register;
