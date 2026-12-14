import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { useToast } from '../context/toastContextValue';
import { getLoggedInUser } from '../services/dataService';
import { fetchMentorInterns } from '../services/userService';
import { fetchFeedbackByMentor, createNewFeedback, removeFeedback } from '../services/feedbackService';
import { 
  Users, 
  MessageSquare, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Trash2
} from 'lucide-react';

const MentorFeedback = () => {
  const { showToast } = useToast();
  const [allInterns, setAllInterns] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackSearch, setFeedbackSearch] = useState('');
  const [feedbackPage, setFeedbackPage] = useState(1);
  const itemsPerPage = 5;

  const [feedbackForm, setFeedbackForm] = useState({ internId: '', feedbackType: 'Weekly', week: '', rating: 5, comments: '' });

  const loggedInUser = getLoggedInUser() || {};
  const currentMentorId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [internsRes, feedbackRes] = await Promise.all([
        fetchMentorInterns(),
        fetchFeedbackByMentor(currentMentorId)
      ]);
      
      const mentorInterns = internsRes.data.interns || [];
      const parsedInterns = mentorInterns.map(item => ({
        ...(item.intern || item),
        projectName: item.projectName,
        progress: item.progress,
        assignmentId: item.assignmentId
      }));
      setAllInterns(parsedInterns);
      setFeedbackList(feedbackRes.data.feedback || []);
    } catch (error) {
      console.error('Failed to load mentor feedback data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentMentorId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const myInterns = allInterns;

  const stats = {
    myInterns: myInterns.length,
    feedbackGiven: feedbackList.length,
  };

  const renderStars = (rating) => '⭐'.repeat(rating || 5);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackForm.internId || !feedbackForm.comments) return;
    try {
      await createNewFeedback({
        mentorId: currentMentorId,
        internId: feedbackForm.internId,
        feedbackType: feedbackForm.feedbackType,
        week: feedbackForm.feedbackType === 'Weekly' ? feedbackForm.week : '',
        rating: Number(feedbackForm.rating),
        comments: feedbackForm.comments
      });
      showToast('Feedback appraisal submitted successfully!', 'success');
      setFeedbackForm({ internId: '', feedbackType: 'Weekly', week: '', rating: 5, comments: '' });
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error submitting feedback', 'error');
    }
  };

  const handleDeleteFeedback = async (feedbackId) => {
    if (!window.confirm('Delete this feedback?')) return;
    try {
      await removeFeedback(feedbackId);
      showToast('Feedback deleted successfully!', 'success');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error deleting feedback', 'error');
    }
  };

  const filteredFeedback = feedbackList.filter(f => {
    const name = f.internId?.name || '';
    const comments = f.comments || '';
    return name.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
           comments.toLowerCase().includes(feedbackSearch.toLowerCase());
  });
  const paginatedFeedback = filteredFeedback.slice((feedbackPage - 1) * itemsPerPage, feedbackPage * itemsPerPage);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading feedback evaluations...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Feedback System</h1>
          <p className="dashboard-subtitle">Provide developmental evaluations for your interns</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={MessageSquare} label="Feedback Reports Given" value={stats.feedbackGiven} color="var(--primary-royal)" />
        <StatCard icon={Users} label="My Team Size" value={stats.myInterns} color="#8B5CF6" />
      </section>

      <div className="dashboard-grid-2">
        {/* Form */}
        <section className="data-section">
          <h2 className="section-title">📝 New Feedback Report</h2>
          {myInterns.length === 0 ? (
            <div className="empty-state">
              <p>No interns assigned. Give feedback to assigned interns.</p>
            </div>
          ) : (
            <form className="modal-form" onSubmit={handleFeedbackSubmit} style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label>Select Intern *</label>
                <select value={feedbackForm.internId} onChange={(e) => setFeedbackForm({ ...feedbackForm, internId: e.target.value })} required>
                  <option value="">— Select Intern —</option>
                  {myInterns.map(i => (
                    <option key={i._id || i.id} value={i._id || i.id}>{i.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label>Review Type</label>
                  <select value={feedbackForm.feedbackType} onChange={(e) => setFeedbackForm({ ...feedbackForm, feedbackType: e.target.value })}>
                    <option value="Weekly">Weekly Review</option>
                    <option value="Final">Final Appraisal</option>
                  </select>
                </div>
                <div>
                  <label>Rating Stars</label>
                  <select value={feedbackForm.rating} onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: Number(e.target.value) })}>
                    <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                    <option value="4">⭐⭐⭐⭐ (4/5)</option>
                    <option value="3">⭐⭐⭐ (3/5)</option>
                    <option value="2">⭐⭐ (2/5)</option>
                    <option value="1">⭐ (1/5)</option>
                  </select>
                </div>
              </div>
              {feedbackForm.feedbackType === 'Weekly' && (
                <div className="form-group">
                  <label>Week Reference</label>
                  <input type="text" placeholder="e.g. Week 1, Week 2" value={feedbackForm.week} onChange={(e) => setFeedbackForm({ ...feedbackForm, week: e.target.value })} />
                </div>
              )}
              <div className="form-group">
                <label>Comments & Observations *</label>
                <textarea rows={4} placeholder="Type detailed mentorship comments..." value={feedbackForm.comments} onChange={(e) => setFeedbackForm({ ...feedbackForm, comments: e.target.value })} required />
              </div>
              <button type="submit" className="modal-submit-btn" style={{ background: 'var(--primary-royal)' }}>Submit Review</button>
            </form>
          )}
        </section>

        {/* History */}
        <section className="data-section">
          <div className="table-toolbar">
            <h2 className="section-title">Evaluation Log</h2>
            <div className="search-input-wrapper" style={{ maxWidth: '200px' }}>
              <Search className="input-icon" size={14} />
              <input
                type="text"
                className="search-input"
                style={{ padding: '8px 10px 8px 30px' }}
                placeholder="Search..."
                value={feedbackSearch}
                onChange={(e) => { setFeedbackSearch(e.target.value); setFeedbackPage(1); }}
              />
            </div>
          </div>

          {filteredFeedback.length === 0 ? (
            <div className="empty-state">
              <MessageSquare className="empty-state-icon" size={32} />
              <p className="empty-state-text">No evaluation reports submitted.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '480px', overflowY: 'auto' }}>
                {paginatedFeedback.map(f => {
                  const fId = f._id || f.id;
                  const name = f.internId?.name || 'Intern';
                  return (
                    <div key={fId} style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', position: 'relative' }}>
                      <button
                        onClick={() => handleDeleteFeedback(fId)}
                        style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}
                        title="Delete Feedback"
                      >
                        <Trash2 size={15} />
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{name}</span>
                        <span className={`status-badge ${f.feedbackType === 'Final' ? 'status-completed' : 'status-active'}`} style={{ fontSize: '10px', padding: '2px 8px' }}>{f.feedbackType}</span>
                        {f.week && <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>({f.week})</span>}
                      </div>
                      <div style={{ color: '#fbbf24', fontSize: '12px', marginBottom: '8px' }}>{renderStars(f.rating)}</div>
                      <p style={{ fontSize: '13px', color: 'var(--text-primary)', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{f.comments}</p>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>{new Date(f.createdAt || Date.now()).toLocaleDateString()}</div>
                    </div>
                  );
                })}
              </div>
              <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
                <button className="pagination-btn" onClick={() => setFeedbackPage(p => Math.max(1, p - 1))} disabled={feedbackPage === 1}>
                  <ChevronLeft size={16} />
                </button>
                <span>Page {feedbackPage} of {Math.ceil(filteredFeedback.length / itemsPerPage)}</span>
                <button className="pagination-btn" onClick={() => setFeedbackPage(p => Math.min(Math.ceil(filteredFeedback.length / itemsPerPage), p + 1))} disabled={feedbackPage >= Math.ceil(filteredFeedback.length / itemsPerPage)}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
};

export default MentorFeedback;
