import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { getLoggedInUser } from '../services/dataService';
import { fetchFeedbackByIntern } from '../services/feedbackService';
import { 
  MessageSquare, 
  BookOpen 
} from 'lucide-react';

const Feedback = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loggedInUser = getLoggedInUser() || {};
  const currentInternId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const feedbackRes = await fetchFeedbackByIntern(currentInternId);
      setFeedbackList(feedbackRes.data.feedback || []);
    } catch (error) {
      console.error('Failed to load feedback reviews:', error);
    } finally {
      setLoading(false);
    }
  }, [currentInternId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const renderStars = (rating) => '⭐'.repeat(rating || 5);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading feedback...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Feedback Appraisals</h1>
          <p className="dashboard-subtitle">Read weekly and final performance feedback reports from your mentor</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={MessageSquare} label="Feedback Reviews" value={feedbackList.length} color="var(--primary-royal)" />
        <StatCard icon={BookOpen} label="Average Rating" value={feedbackList.length ? (feedbackList.reduce((acc, curr) => acc + curr.rating, 0) / feedbackList.length).toFixed(1) : '—'} color="var(--accent-amber)" />
      </section>

      <section className="data-section">
        <h2 className="section-title">All Mentorship Appraisals</h2>
        {feedbackList.length === 0 ? (
          <div className="empty-state">
            <MessageSquare className="empty-state-icon" size={38} />
            <p className="empty-state-text">No feedback reviews received yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginTop: '15px' }}>
            {feedbackList.map(f => {
              const fId = f._id || f.id;
              const mentorName = f.mentorId?.name || 'Your Mentor';
              return (
                <div key={fId} style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: 'var(--primary-dark)' }}>{mentorName}</h4>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(f.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                    <span className={`status-badge ${f.feedbackType === 'Final' ? 'status-completed' : 'status-active'}`}>{f.feedbackType}</span>
                  </div>
                  {f.week && (
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      📅 Period: <strong>{f.week}</strong>
                    </div>
                  )}
                  <div style={{ color: '#fbbf24', fontSize: '14px', marginBottom: '12px', letterSpacing: '2px' }}>{renderStars(f.rating)}</div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', margin: 0, fontStyle: 'italic', background: 'var(--bg-hover)', padding: '14px', borderRadius: '8px', borderLeft: '4px solid var(--primary-royal)', whiteSpace: 'pre-wrap' }}>
                    "{f.comments}"
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
};

export default Feedback;
