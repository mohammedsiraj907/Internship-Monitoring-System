import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { getLoggedInUser } from '../services/dataService';
import { fetchMeetingsByIntern } from '../services/meetingService';
import { 
  Calendar,
  ExternalLink 
} from 'lucide-react';

const formatMeetingDate = (value) => value
  ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
  : '—';

const Meetings = () => {
  const [meetingList, setMeetingList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loggedInUser = getLoggedInUser() || {};
  const currentInternId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const meetingsRes = await fetchMeetingsByIntern(currentInternId);
      setMeetingList(meetingsRes.data.meetings || []);
    } catch (error) {
      console.error('Failed to load meetings data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentInternId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getStatusClass = (s) => {
    if (s === 'In Progress' || s === 'Active' || s === 'Scheduled') return 'status-active';
    if (s === 'Completed') return 'status-completed';
    return 'status-cancelled';
  };

  const upcomingMeetings = meetingList.filter(m => m.status === 'Scheduled').length;

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading meetings...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Meetings & Sessions</h1>
          <p className="dashboard-subtitle">Stay updated on all scheduled mentorship meetings with your mentor</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={Calendar} label="Total Meetings" value={meetingList.length} color="var(--primary-royal)" />
        <StatCard icon={Calendar} label="Upcoming Scheduled" value={upcomingMeetings} color="var(--accent-cyan)" />
      </section>

      <section className="data-section">
        <h2 className="section-title">All Mentorship Sessions</h2>
        {meetingList.length === 0 ? (
          <div className="empty-state">
            <Calendar className="empty-state-icon" size={38} />
            <p className="empty-state-text">No mentorship meetings scheduled yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginTop: '15px' }}>
            {meetingList.map(m => {
              const mId = m._id || m.id;
              const mentorName = m.mentorId?.name || 'Your Mentor';
              const dateStr = formatMeetingDate(m.meetingDate);
              const isScheduled = m.status === 'Scheduled';
              return (
                <div key={mId} style={{ background: '#FFFFFF', border: '1px solid var(--border)', borderRadius: '12px', padding: '24px', boxShadow: 'var(--shadow-soft)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '600', color: 'var(--primary-dark)' }}>{mentorName}</h4>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{new Date(m.createdAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                    <span className={`status-badge ${getStatusClass(m.status)}`}>{m.status}</span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                    📅 Date: <strong>{dateStr}</strong> {m.meetingTime && `at ${m.meetingTime}`}
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 16px 0' }}>
                    <strong>Agenda:</strong> {m.agenda}
                  </p>
                  {m.meetingLink && isScheduled && (
                    <div>
                      <a href={m.meetingLink} target="_blank" rel="noopener noreferrer" className="btn-sm btn-primary-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
                        <ExternalLink size={14} />
                        <span>Join Meeting Session</span>
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
};

export default Meetings;
