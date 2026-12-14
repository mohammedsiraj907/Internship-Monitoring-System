import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import DashboardChart from '../components/DashboardChart';
import { getLoggedInUser } from '../services/dataService';
import { fetchMentorInterns } from '../services/userService';
import { fetchTasks } from '../services/taskService';
import { fetchMentorProgress } from '../services/progressService';
import { fetchMeetingsByMentor } from '../services/meetingService';
import { fetchFeedbackByMentor } from '../services/feedbackService';
import { 
  Users, 
  CheckSquare, 
  TrendingUp, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  Search
} from 'lucide-react';

const MentorDashboard = () => {
  const [allTasks, setAllTasks] = useState([]);
  const [allInterns, setAllInterns] = useState([]);
  const [progressData, setProgressData] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, internProgress: [] });
  const [meetingList, setMeetingList] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search and pagination states for dashboard interns view
  const [internSearch, setInternSearch] = useState('');
  const [internPage, setInternPage] = useState(1);
  const itemsPerPage = 5;

  const loggedInUser = getLoggedInUser() || {};
  const currentMentorId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksRes, internsRes, progressRes, feedbackRes, meetingsRes] = await Promise.all([
        fetchTasks(),
        fetchMentorInterns(),
        fetchMentorProgress(currentMentorId),
        fetchFeedbackByMentor(currentMentorId),
        fetchMeetingsByMentor(currentMentorId)
      ]);
      setAllTasks(tasksRes.data.tasks || []);
      
      const mentorInterns = internsRes.data.interns || [];
      const parsedInterns = mentorInterns.map(item => ({
        ...(item.intern || item),
        projectName: item.projectName,
        progress: item.progress,
        assignmentId: item.assignmentId
      }));
      setAllInterns(parsedInterns);
      
      setProgressData(progressRes.data || { totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, internProgress: [] });
      setFeedbackList(feedbackRes.data.feedback || []);
      setMeetingList(meetingsRes.data.meetings || []);
    } catch (error) {
      console.error('Failed to load mentor dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentMentorId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const myAssignments = allInterns.map(i => ({
    _id: i.assignmentId,
    mentorId: currentMentorId,
    internId: i._id || i.id,
    projectName: i.projectName,
    project: i.project || i.projectName,
    status: 'Active'
  }));

  const myInterns = allInterns;

  const myTasks = allTasks.filter((t) => {
    const tMentorId = t.mentorId?._id || t.mentorId || '';
    return String(tMentorId) === String(currentMentorId);
  });

  const stats = {
    myInterns: myInterns.length,
    activeTasks: myTasks.filter((t) => t.status === 'Active' || t.status === 'Pending' || t.status === 'In Progress' || t.status === 'Not Started').length,
    completedTasks: myTasks.filter((t) => t.status === 'Completed').length,
    feedbackGiven: feedbackList.length,
    scheduledMeetings: meetingList.filter(m => m.status === 'Scheduled').length,
  };

  const getProgressColor = (p) => p >= 75 ? '#10b981' : p >= 50 ? '#f59e0b' : '#ef4444';

  const filteredInterns = myInterns.filter(i => 
    i.name.toLowerCase().includes(internSearch.toLowerCase()) ||
    i.email.toLowerCase().includes(internSearch.toLowerCase())
  );
  const paginatedInterns = filteredInterns.slice((internPage - 1) * itemsPerPage, internPage * itemsPerPage);

  const internProgressLabels = progressData.internProgress.map(ip => ip.internName || 'Intern');
  const internProgressValues = progressData.internProgress.map(ip => ip.progress || 0);

  const progressChartData = {
    labels: internProgressLabels.length ? internProgressLabels : ['No Interns'],
    datasets: [{
      label: 'Completion Progress (%)',
      data: internProgressValues.length ? internProgressValues : [0],
      backgroundColor: 'rgba(37, 99, 235, 0.8)',
      borderColor: 'var(--primary-royal)',
      borderWidth: 1,
      borderRadius: 6
    }]
  };

  const progressChartOptions = {
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: { font: { family: "'Poppins', sans-serif" } }
      },
      x: {
        ticks: { font: { family: "'Poppins', sans-serif" } }
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading platform data...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Mentor Hub</h1>
          <p className="dashboard-subtitle">Coordinate tasks, schedules, and reviews for your team</p>
        </div>
        <div className="header-actions">
          <span className="header-date">
            📅 {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </header>

      {/* Stats */}
      <section className="stats-grid">
        <StatCard icon={Users} label="Assigned Interns" value={stats.myInterns} color="var(--primary-royal)" />
        <StatCard icon={CheckSquare} label="Total Tasks Published" value={progressData.totalTasks} color="#8B5CF6" />
        <StatCard icon={TrendingUp} label="Average Team Progress" value={`${progressData.progress}%`} color="var(--accent-green)" />
        <StatCard icon={Calendar} label="Scheduled Sessions" value={stats.scheduledMeetings} color="var(--accent-cyan)" />
      </section>

      {/* Analytics */}
      <div className="dashboard-grid-2">
        <section className="chart-card" style={{ minHeight: '320px' }}>
          <h3 className="section-title" style={{ marginBottom: '16px', alignSelf: 'flex-start' }}>Intern Completion Tracking</h3>
          <div style={{ width: '100%', height: '240px' }}>
            <DashboardChart type="bar" data={progressChartData} options={progressChartOptions} />
          </div>
        </section>

        {/* Upcoming scheduled */}
        <section className="meetings-section" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="section-header">
            <h2 className="section-title">📅 Upcoming Sessions</h2>
          </div>
          {meetingList.filter(m => m.status === 'Scheduled').length === 0 ? (
            <div className="empty-state" style={{ flex: 1 }}>
              <Calendar className="empty-state-icon" size={32} />
              <p className="empty-state-text">No upcoming meetings scheduled.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {meetingList.filter(m => m.status === 'Scheduled').slice(0, 3).map(m => {
                const mId = m._id || m.id;
                const name = m.internId?.name || 'Intern';
                return (
                  <div key={mId} style={{ padding: '12px', background: 'var(--bg-hover)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                      <span style={{ fontWeight: '600', color: 'var(--primary-dark)' }}>{name}</span>
                      <span className="status-badge status-active" style={{ fontSize: '10px', padding: '1px 6px' }}>{m.meetingTime || 'Scheduled'}</span>
                    </div>
                    <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: 'var(--text-primary)' }}>{m.agenda}</p>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Date: {m.meetingDate ? new Date(m.meetingDate).toLocaleDateString() : '—'}</div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Team progress tracker list */}
      <section className="data-section" style={{ marginTop: '20px' }}>
        <div className="table-toolbar">
          <h2 className="section-title">My Interns</h2>
          <div className="search-input-wrapper">
            <Search className="input-icon" size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search interns..."
              value={internSearch}
              onChange={(e) => { setInternSearch(e.target.value); setInternPage(1); }}
            />
          </div>
        </div>

        {filteredInterns.length === 0 ? (
          <div className="empty-state">
            <Users className="empty-state-icon" size={38} />
            <p className="empty-state-text">No assigned interns matched your search query.</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Intern Name</th>
                    <th>Project</th>
                    <th>Progress Completion</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedInterns.map((intern) => {
                    const internIdVal = intern._id || intern.id;
                    const assignment = myAssignments.find(a => {
                      const aInternId = a.internId?._id || a.internId || a.intern;
                      return String(aInternId) === String(internIdVal);
                    });
                    const internProg = progressData.internProgress.find(ip => String(ip.internId) === String(internIdVal)) || { progress: 0 };
                    return (
                      <tr key={internIdVal}>
                        <td>
                          <div className="table-user">
                            <div className="table-avatar intern-avatar">{intern.name.charAt(0)}</div>
                            <div>
                              <span className="user-name">{intern.name}</span>
                              <span className="user-email">{intern.email}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className="project-tag">{intern.project || (assignment ? assignment.projectName || assignment.project : '—')}</span></td>
                        <td>
                          <div className="progress-cell">
                            <div className="progress-bar-bg">
                              <div className="progress-bar-fill" style={{ width: `${internProg.progress}%`, background: getProgressColor(internProg.progress) }}></div>
                            </div>
                            <span className="progress-text">{internProg.progress}%</span>
                          </div>
                        </td>
                        <td><span className="status-badge status-active">Active</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
              <button className="pagination-btn" onClick={() => setInternPage(p => Math.max(1, p - 1))} disabled={internPage === 1}>
                <ChevronLeft size={16} />
              </button>
              <span>Page {internPage} of {Math.ceil(filteredInterns.length / itemsPerPage)}</span>
              <button className="pagination-btn" onClick={() => setInternPage(p => Math.min(Math.ceil(filteredInterns.length / itemsPerPage), p + 1))} disabled={internPage >= Math.ceil(filteredInterns.length / itemsPerPage)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
};

export default MentorDashboard;
