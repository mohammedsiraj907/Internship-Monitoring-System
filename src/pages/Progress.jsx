import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import DashboardChart from '../components/DashboardChart';
import { getLoggedInUser } from '../services/dataService';
import { fetchTasks } from '../services/taskService';
import { fetchInternProgress } from '../services/progressService';
import { 
  CheckSquare, 
  TrendingUp, 
  Search, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';

const Progress = () => {
  const [allTasks, setAllTasks] = useState([]);
  const [progressData, setProgressData] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, upcomingDeadlines: [] });
  const [loading, setLoading] = useState(true);
  const [taskSearch, setTaskSearch] = useState('');
  const [taskPage, setTaskPage] = useState(1);
  const itemsPerPage = 5;

  const loggedInUser = getLoggedInUser() || {};
  const currentInternId = loggedInUser.id || loggedInUser._id;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksRes, progressRes] = await Promise.all([
        fetchTasks(),
        fetchInternProgress(currentInternId)
      ]);
      setAllTasks(tasksRes.data.tasks || []);
      setProgressData(progressRes.data || { totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, upcomingDeadlines: [] });
    } catch (error) {
      console.error('Failed to load intern progress data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentInternId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const myTasks = allTasks.filter((t) => {
    const tInternId = t.internId?._id || t.internId || '';
    return String(tInternId) === String(currentInternId);
  });

  const getStatusClass = (s) => {
    if (s === 'In Progress' || s === 'Active') return 'status-active';
    if (s === 'Completed') return 'status-completed';
    return 'status-pending';
  };

  const getProgressColor = (p) => p >= 75 ? 'var(--accent-green)' : p >= 50 ? 'var(--accent-amber)' : 'var(--accent-red)';
  const getPriorityClass = (p) => `priority-${(p || 'medium').toLowerCase()}`;

  const taskStatusChartData = {
    labels: ['Not Started', 'In Progress', 'Completed'],
    datasets: [{
      data: [
        myTasks.filter((t) => t.status === 'Not Started' || t.status === 'Pending').length,
        myTasks.filter((t) => t.status === 'In Progress' || t.status === 'Active').length,
        myTasks.filter((t) => t.status === 'Completed').length
      ],
      backgroundColor: ['#F59E0B', '#06B6D4', '#10B981'],
      borderWidth: 0
    }]
  };

  const filteredTasks = myTasks.filter(t => 
    (t.title || '').toLowerCase().includes(taskSearch.toLowerCase()) ||
    (t.description || '').toLowerCase().includes(taskSearch.toLowerCase())
  );
  const paginatedTasks = filteredTasks.slice((taskPage - 1) * itemsPerPage, taskPage * itemsPerPage);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading progress tracking...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Academic & Project Progress</h1>
          <p className="dashboard-subtitle">Monitor task metrics and overall completion percentage</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={CheckSquare} label="Total Tasks Assigned" value={myTasks.length} color="var(--primary-royal)" />
        <StatCard icon={CheckSquare} label="Completed Tasks" value={myTasks.filter(t => t.status === 'Completed').length} color="var(--accent-green)" />
        <StatCard icon={TrendingUp} label="Progress Completion" value={`${progressData.progress}%`} color="#8B5CF6" />
      </section>

      <div className="dashboard-grid-2" style={{ marginTop: '20px' }}>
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

        {/* Task Status Doughnut */}
        <section className="chart-card">
          <h3 className="section-title" style={{ marginBottom: '16px', alignSelf: 'flex-start' }}>Task Status Distribution</h3>
          <div className="chart-container-inner">
            <DashboardChart type="doughnut" data={taskStatusChartData} />
          </div>
        </section>
      </div>

      {/* Tasks list */}
      <section className="data-section" style={{ marginTop: '28px' }}>
        <div className="table-toolbar">
          <h2 className="section-title">All Task Progress Records</h2>
          <div className="search-input-wrapper">
            <Search className="input-icon" size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks..."
              value={taskSearch}
              onChange={(e) => { setTaskSearch(e.target.value); setTaskPage(1); }}
            />
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <CheckSquare className="empty-state-icon" size={38} />
            <p className="empty-state-text">No tasks found.</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr><th>Task</th><th>Priority</th><th>Status</th><th>Progress</th><th>Deadline</th></tr>
                </thead>
                <tbody>
                  {paginatedTasks.map((task) => {
                    const taskId = task._id || task.id;
                    let progressVal = 0;
                    if (task.status === 'Completed') progressVal = 100;
                    else if (task.status === 'In Progress') progressVal = 50;

                    return (
                      <tr key={taskId}>
                        <td className="task-name-cell" style={{ fontWeight: '600' }}>{task.title}</td>
                        <td><span className={`priority-badge ${getPriorityClass(task.priority)}`}>{task.priority}</span></td>
                        <td><span className={`status-badge ${getStatusClass(task.status)}`}>{task.status}</span></td>
                        <td>
                          <div className="progress-cell">
                            <div className="progress-bar-bg">
                              <div className="progress-bar-fill" style={{ width: `${progressVal}%`, background: getProgressColor(progressVal) }}></div>
                            </div>
                            <span className="progress-text">{progressVal}%</span>
                          </div>
                        </td>
                        <td className="date-cell">{task.dueDate || task.deadline ? new Date(task.dueDate || task.deadline).toLocaleDateString() : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
              <button className="pagination-btn" onClick={() => setTaskPage(p => Math.max(1, p - 1))} disabled={taskPage === 1}>
                <ChevronLeft size={16} />
              </button>
              <span>Page {taskPage} of {Math.ceil(filteredTasks.length / itemsPerPage)}</span>
              <button className="pagination-btn" onClick={() => setTaskPage(p => Math.min(Math.ceil(filteredTasks.length / itemsPerPage), p + 1))} disabled={taskPage >= Math.ceil(filteredTasks.length / itemsPerPage)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </section>
    </>
  );
};

export default Progress;
