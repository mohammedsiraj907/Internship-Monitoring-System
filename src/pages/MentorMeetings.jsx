import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { useToast } from '../context/toastContextValue';
import { getLoggedInUser } from '../services/dataService';
import { fetchMentorInterns } from '../services/userService';
import { fetchMeetingsByMentor, createNewMeeting, updateExistingMeeting, removeMeeting } from '../services/meetingService';
import { 
  Users, 
  Calendar, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  Trash2,
  ExternalLink
} from 'lucide-react';

const formatMeetingDate = (value) => value
  ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
  : '—';

const MentorMeetings = () => {
  const { showToast } = useToast();
  const [allInterns, setAllInterns] = useState([]);
  const [meetingList, setMeetingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meetingSearch, setMeetingSearch] = useState('');
  const [meetingPage, setMeetingPage] = useState(1);
  const itemsPerPage = 5;

  const [meetingForm, setMeetingForm] = useState({ internId: '', meetingDate: '', meetingTime: '', agenda: '', meetingLink: '' });

  const loggedInUser = getLoggedInUser() || {};
  const currentMentorId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [internsRes, meetingsRes] = await Promise.all([
        fetchMentorInterns(),
        fetchMeetingsByMentor(currentMentorId)
      ]);
      
      const mentorInterns = internsRes.data.interns || [];
      const parsedInterns = mentorInterns.map(item => ({
        ...(item.intern || item),
        projectName: item.projectName,
        progress: item.progress,
        assignmentId: item.assignmentId
      }));
      setAllInterns(parsedInterns);
      setMeetingList(meetingsRes.data.meetings || []);
    } catch (error) {
      console.error('Failed to load mentor meetings data:', error);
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
    scheduledMeetings: meetingList.filter(m => m.status === 'Scheduled').length,
  };

  const getStatusClass = (s) => {
    if (s === 'Active' || s === 'In Progress' || s === 'Scheduled') return 'status-active';
    if (s === 'Completed') return 'status-completed';
    if (s === 'Cancelled') return 'status-cancelled';
    return 'status-pending';
  };

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();
    if (!meetingForm.internId || !meetingForm.meetingDate || !meetingForm.agenda) return;
    try {
      await createNewMeeting({
        mentorId: currentMentorId,
        internId: meetingForm.internId,
        meetingDate: meetingForm.meetingDate,
        meetingTime: meetingForm.meetingTime,
        agenda: meetingForm.agenda,
        meetingLink: meetingForm.meetingLink,
        status: 'Scheduled'
      });
      showToast('Meeting scheduled successfully!', 'success');
      setMeetingForm({ internId: '', meetingDate: '', meetingTime: '', agenda: '', meetingLink: '' });
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error scheduling meeting', 'error');
    }
  };

  const handleMeetingStatusChange = async (meetingId, status) => {
    try {
      await updateExistingMeeting(meetingId, { status });
      showToast('Meeting status updated successfully!', 'success');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating meeting status', 'error');
    }
  };

  const handleDeleteMeeting = async (meetingId) => {
    if (!window.confirm('Delete this meeting?')) return;
    try {
      await removeMeeting(meetingId);
      showToast('Meeting deleted successfully!', 'success');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error deleting meeting', 'error');
    }
  };

  const filteredMeetings = meetingList.filter(m => {
    const name = m.internId?.name || '';
    const agenda = m.agenda || '';
    return name.toLowerCase().includes(meetingSearch.toLowerCase()) ||
           agenda.toLowerCase().includes(meetingSearch.toLowerCase());
  });
  const paginatedMeetings = filteredMeetings.slice((meetingPage - 1) * itemsPerPage, meetingPage * itemsPerPage);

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
          <h1 className="dashboard-title">Meeting Scheduler</h1>
          <p className="dashboard-subtitle">Book and review interactive sessions with your interns</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={Calendar} label="Scheduled Sessions" value={stats.scheduledMeetings} color="var(--primary-royal)" />
        <StatCard icon={Users} label="My Interns" value={stats.myInterns} color="#8B5CF6" />
      </section>

      <div className="dashboard-grid-2">
        {/* Form */}
        <section className="data-section">
          <h2 className="section-title">📅 Schedule New Session</h2>
          {myInterns.length === 0 ? (
            <div className="empty-state">
              <p>No interns assigned. Meetings can only be booked with assigned interns.</p>
            </div>
          ) : (
            <form className="modal-form" onSubmit={handleScheduleMeeting} style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label>Select Intern *</label>
                <select value={meetingForm.internId} onChange={(e) => setMeetingForm({ ...meetingForm, internId: e.target.value })} required>
                  <option value="">— Select Intern —</option>
                  {myInterns.map(i => (
                    <option key={i._id || i.id} value={i._id || i.id}>{i.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '12px' }}>
                <div>
                  <label>Meeting Date *</label>
                  <input type="date" value={meetingForm.meetingDate} onChange={(e) => setMeetingForm({ ...meetingForm, meetingDate: e.target.value })} required />
                </div>
                <div>
                  <label>Time</label>
                  <input type="time" value={meetingForm.meetingTime} onChange={(e) => setMeetingForm({ ...meetingForm, meetingTime: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Meeting Link (URL)</label>
                <input type="url" placeholder="e.g. Teams link" value={meetingForm.meetingLink} onChange={(e) => setMeetingForm({ ...meetingForm, meetingLink: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Agenda *</label>
                <textarea rows={3} placeholder="Meeting agenda..." value={meetingForm.agenda} onChange={(e) => setMeetingForm({ ...meetingForm, agenda: e.target.value })} required />
              </div>
              <button type="submit" className="modal-submit-btn" style={{ background: 'var(--primary-royal)' }}>Schedule Session</button>
            </form>
          )}
        </section>

        {/* List */}
        <section className="data-section">
          <div className="table-toolbar">
            <h2 className="section-title">Upcoming & History</h2>
            <div className="search-input-wrapper" style={{ maxWidth: '200px' }}>
              <Search className="input-icon" size={14} />
              <input
                type="text"
                className="search-input"
                style={{ padding: '8px 10px 8px 30px' }}
                placeholder="Search..."
                value={meetingSearch}
                onChange={(e) => { setMeetingSearch(e.target.value); setMeetingPage(1); }}
              />
            </div>
          </div>

          {filteredMeetings.length === 0 ? (
            <div className="empty-state">
              <Calendar className="empty-state-icon" size={32} />
              <p className="empty-state-text">No meetings scheduled yet.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '480px', overflowY: 'auto' }}>
                {paginatedMeetings.map(m => {
                  const mId = m._id || m.id;
                  const name = m.internId?.name || 'Intern';
                  const dateStr = formatMeetingDate(m.meetingDate);
                  return (
                    <div key={mId} style={{ background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', position: 'relative' }}>
                      <button
                        onClick={() => handleDeleteMeeting(mId)}
                        style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', color: 'var(--accent-red)', cursor: 'pointer' }}
                        title="Delete Meeting"
                      >
                        <Trash2 size={15} />
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{name}</span>
                        <span className={`status-badge ${getStatusClass(m.status)}`} style={{ fontSize: '10px', padding: '2px 8px' }}>{m.status}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={12} />
                        <span>{dateStr} {m.meetingTime && `at ${m.meetingTime}`}</span>
                      </div>
                      <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: '0 0 12px 0' }}><strong>Agenda:</strong> {m.agenda}</p>
                      
                      {m.meetingLink && (
                        <div style={{ marginBottom: '14px' }}>
                          <a href={m.meetingLink} target="_blank" rel="noopener noreferrer" className="btn-sm btn-primary-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none', fontSize: '11px', padding: '4px 10px' }}>
                            <ExternalLink size={12} />
                            <span>Join meeting</span>
                          </a>
                        </div>
                      )}

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Status:</span>
                        <select
                          style={{ background: '#FFFFFF', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '11px', padding: '2px 6px', borderRadius: '4px', cursor: 'pointer' }}
                          value={m.status}
                          onChange={(e) => handleMeetingStatusChange(mId, e.target.value)}
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
                <button className="pagination-btn" onClick={() => setMeetingPage(p => Math.max(1, p - 1))} disabled={meetingPage === 1}>
                  <ChevronLeft size={16} />
                </button>
                <span>Page {meetingPage} of {Math.ceil(filteredMeetings.length / itemsPerPage)}</span>
                <button className="pagination-btn" onClick={() => setMeetingPage(p => Math.min(Math.ceil(filteredMeetings.length / itemsPerPage), p + 1))} disabled={meetingPage >= Math.ceil(filteredMeetings.length / itemsPerPage)}>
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

export default MentorMeetings;
