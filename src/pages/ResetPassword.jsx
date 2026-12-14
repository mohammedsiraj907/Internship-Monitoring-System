import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { updatePassword } from '../services/api';
import {
  Lock,
  Compass,
  TrendingUp,
  Users,
  CheckSquare,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle
} from 'lucide-react';

const ResetPassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await updatePassword({ currentPassword, newPassword });
      setSuccess(res.data.message || 'Password reset successful!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to server. Please try again later.');
      } else {
        setError(err.response?.data?.message || 'Password reset failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page fade-in">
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
              <h2>Change Password</h2>
              <p>Verify your current password before choosing a new one</p>
            </div>

            {error && (
              <div className="login-error" id="reset-error">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="login-error" style={{ background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.18)', color: 'var(--accent-green)' }}>
                <CheckCircle size={16} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="current-password">Current Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="current-password"
                    type="password"
                    placeholder="Enter your current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="new-password">New Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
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
                <label htmlFor="confirm-new-password">Confirm New Password</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="confirm-new-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your new password"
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

              <button
                type="submit"
                className="login-btn"
                id="reset-btn"
                disabled={loading}
              >
                {loading ? (
                  <span className="btn-loader"></span>
                ) : (
                  <>
                    <span>Change Password</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="auth-switch">
              <p><button type="button" className="auth-switch-link" onClick={() => navigate(-1)}>Back to dashboard</button></p>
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

export default ResetPassword;
