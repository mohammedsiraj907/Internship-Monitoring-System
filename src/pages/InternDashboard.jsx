import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { getLoggedInUser } from '../services/dataService';
import { fetchInternMentor } from '../services/userService';
import { fetchTasks } from '../services/taskService';
import { fetchInternProgress } from '../services/progressService';
import { fetchMeetingsByIntern } from '../services/meetingService';
import { fetchFeedbackByIntern } from '../services/feedbackService';
import {
  CheckSquare,
  Calendar,
  Users,
  Briefcase,
  Mail,
  TrendingUp
} from 'lucide-react';

const InternDashboard = () => {
  const [allAssignments, setAllAssignments] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [allMentors, setAllMentors] = useState([]);
  const [progressData, setProgressData] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, upcomingDeadlines: [] });
  const [meetingList, setMeetingList] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loggedInUser = getLoggedInUser() || {};
  const currentInternId = loggedInUser.id || loggedInUser._id;
  const currentInternEmail = loggedInUser.email || '';

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksRes, mentorRes, progressRes, feedbackRes, meetingsRes] = await Promise.all([
        fetchTasks(),
        fetchInternMentor().catch((error) => {
          if (error.response?.status === 404) return { data: null };
          throw error;
        }),
        fetchInternProgress(currentInternId),
        fetchFeedbackByIntern(currentInternId),
        fetchMeetingsByIntern(currentInternId)
      ]);
      setAllTasks(tasksRes.data.tasks || []);
      
      const mentorData = mentorRes.data?.mentor ? [mentorRes.data.mentor] : [];
      const assignmentData = mentorRes.data?.assignment ? [mentorRes.data.assignment] : [];
      setAllMentors(mentorData);
      setAllAssignments(assignmentData);
      
      setProgressData(progressRes.data || { totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, upcomingDeadlines: [] });
      setFeedbackList(feedbackRes.data.feedback || []);
      setMeetingList(meetingsRes.data.meetings || []);
    } catch (error) {
      console.error('Failed to load intern dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentInternId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Find assignment
  const internAssignment = allAssignments.find((a) => {
    const aInternId = a.internId?._id || a.internId || a.intern;
    const aInternEmail = a.internEmail || a.internId?.email || '';
    return String(aInternId) === String(currentInternId) || 
           aInternEmail.toLowerCase() === currentInternEmail.toLowerCase();
  });

  // Find mentor
  const myMentor = internAssignment
    ? allMentors.find((m) => {
        const mentorIdVal = m._id || m.id;
        const aMentorId = internAssignment.mentorId?._id || internAssignment.mentorId || internAssignment.mentor;
        return String(mentorIdVal) === String(aMentorId);
      })
    : null;

  // Find tasks
  const myTasks = allTasks.filter((t) => {
    const tInternId = t.internId?._id || t.internId || '';
    return String(tInternId) === String(currentInternId);
  });

  const stats = {
    myTasks: myTasks.length,
    completedTasks: myTasks.filter(t => t.status === 'Completed').length,
    activeTasks: myTasks.filter(t => t.status !== 'Completed').length,
    progressPercentage: progressData.progress,
    feedbackReceived: feedbackList.length,
    upcomingMeetings: meetingList.filter(m => m.status === 'Scheduled').length,
  };

  const getPriorityClass = (taskPriority) => `priority-${(taskPriority || 'medium').toLowerCase()}`;

  const getProgressColor = (p) => p >= 75 ? 'var(--accent-green)' : p >= 50 ? 'var(--accent-amber)' : 'var(--accent-red)';

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading intern workspace...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Intern Dashboard</h1>
          <p className="dashboard-subtitle">Track your tasks, progress, and stay updated</p>
        </div>
        <div className="header-actions">
          <div className="header-date">
            📅 {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>
      </header>

      {/* Stats */}
      <section className="stats-grid">
        <StatCard icon={CheckSquare} label="My Tasks" value={stats.myTasks} color="var(--primary-royal)" />
        <StatCard icon={CheckSquare} label="Completed Tasks" value={stats.completedTasks} color="var(--accent-green)" />
        <StatCard icon={Calendar} label="Upcoming Meetings" value={stats.upcomingMeetings} color="var(--accent-cyan)" />
        <StatCard icon={TrendingUp} label="Total Progress" value={`${stats.progressPercentage}%`} color="#8B5CF6" />
      </section>

      {/* Progress Bar & Chart Analytics */}
      <div className="dashboard-grid-2">
        {/* Progress bar */}
        <section className="data-section" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>Overall Progress</h2>
          <div style={{ background: 'var(--bg-hover)', borderRadius: '12px', padding: '24px', border: '1px solid var(--border)', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>Completion Progress</span>
              <span style={{ fontWeight: '750', color: getProgressColor(progressData.progress) }}>{progressData.progress}%</span>
            </div>
            <div style={{ background: 'var(--border)', borderRadius: '9999px', height: '14px', overflow: 'hidden' }}>
              <div style={{ background: getProgressColor(progressData.progress), height: '100%', width: `${progressData.progress}%`, transition: 'width 0.6s ease-out' }}></div>
            </div>
          </div>
        </section>

        {/* Short mentor quick info card */}
        <section className="data-section" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h2 className="section-title" style={{ marginBottom: '16px' }}>My Mentor Contact</h2>
          <div style={{ background: 'var(--bg-hover)', borderRadius: '12px', padding: '16px', border: '1px solid var(--border)', flex: 1, display: 'flex', alignItems: 'center', gap: '16px' }}>
            {myMentor ? (
              <>
                <div className="table-avatar intern-avatar" style={{ width: '48px', height: '48px', fontSize: '20px' }}>{myMentor.name.charAt(0)}</div>
                <div>
                  <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', color: 'var(--primary-dark)' }}>{myMentor.name}</h4>
                  <p style={{ margin: '0', fontSize: '12px', color: 'var(--text-muted)' }}>{myMentor.email}</p>
                </div>
              </>
            ) : (
              <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>No mentor assigned yet.</p>
            )}
          </div>
        </section>
      </div>

      <div className="dashboard-grid-3" style={{ marginTop: '20px' }}>
        {/* My Mentor Card */}
        <section className="mentor-card-section">
          <h2 className="section-title">My Mentor</h2>
          {myMentor ? (
            <div className="mentor-profile-card">
              <div className="mentor-profile-header">
                <div className="mentor-avatar-large">{myMentor.name.charAt(0)}</div>
                <h3 className="mentor-name">{myMentor.name}</h3>
                <p className="mentor-dept">{myMentor.department || 'Technology'}</p>
              </div>
              <div className="mentor-details">
                <div className="mentor-detail-item">
                  <Mail size={16} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{myMentor.email}</span>
                </div>
                <div className="mentor-detail-item">
                  <Briefcase size={16} />
                  <span>{myMentor.department || 'Technology'}</span>
                </div>
              </div>
              <a className="contact-mentor-btn" href={`mailto:${myMentor.email}`}>Message Mentor</a>
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <Users className="empty-state-icon" size={32} />
              <p className="empty-state-text">No mentor assigned yet. Please contact your admin.</p>
            </div>
          )}
        </section>

        {/* Upcoming Deadlines */}
        <section className="task-progress-section">
          <h2 className="section-title">Upcoming Deadlines</h2>
          {progressData.upcomingDeadlines.length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <Calendar className="empty-state-icon" size={32} />
              <p className="empty-state-text">No upcoming task deadlines.</p>
            </div>
          ) : (
            <div className="task-progress-list">
              {progressData.upcomingDeadlines.map((task) => {
                const taskId = task._id || task.id;
                const deadlineStr = task.dueDate || task.deadline ? new Date(task.dueDate || task.deadline).toLocaleDateString() : 'No date';
                return (
                  <div key={taskId} style={{ padding: '12px', background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontWeight: '600', fontSize: '13px', color: 'var(--primary-dark)' }}>{task.title}</span>
                      <span className={`priority-badge ${getPriorityClass(task.priority)}`} style={{ fontSize: '10px' }}>{task.priority}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
                      <span>Status: {task.status}</span>
                      <span>Due: {deadlineStr}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming Meetings */}
        <section className="meetings-section">
          <h2 className="section-title">Upcoming Meetings</h2>
          {meetingList.filter(m => m.status === 'Scheduled').length === 0 ? (
            <div className="empty-state" style={{ padding: '30px 20px' }}>
              <Calendar className="empty-state-icon" size={32} />
              <p className="empty-state-text">No upcoming meetings scheduled.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {meetingList.filter(m => m.status === 'Scheduled').slice(0, 3).map(m => {
                const mId = m._id || m.id;
                const mentorName = m.mentorId?.name || 'Mentor';
                const dateStr = m.meetingDate ? new Date(m.meetingDate).toLocaleDateString() : '—';
                return (
                  <div key={mId} style={{ padding: '12px', background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{mentorName}</span>
                      <span className="status-badge status-active" style={{ fontSize: '10px', padding: '1px 5px' }}>{m.meetingTime || 'Scheduled'}</span>
                    </div>
                    <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: 'var(--text-primary)' }}>{m.agenda}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Date: {dateStr}</span>
                      {m.meetingLink && (
                        <a href={m.meetingLink} target="_blank" rel="noopener noreferrer" className="btn-sm btn-primary-sm" style={{ padding: '3px 8px', fontSize: '10px', textDecoration: 'none' }}>
                          Join link
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default InternDashboard;
