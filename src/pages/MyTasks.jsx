import { useState, useEffect, useCallback } from 'react';
import StatCard from '../components/StatCard';
import { useToast } from '../context/toastContextValue';
import { getLoggedInUser } from '../services/dataService';
import { fetchTasks, updateExistingTask, uploadTaskEvidence, downloadTaskEvidence, getEvidenceDownloadErrorMessage } from '../services/taskService';
import { fetchInternProgress } from '../services/progressService';
import { 
  CheckSquare, 
  TrendingUp,
  Download
} from 'lucide-react';

const MyTasks = () => {
  const { showToast } = useToast();
  const [allTasks, setAllTasks] = useState([]);
  const [progressData, setProgressData] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0, upcomingDeadlines: [] });
  const [loading, setLoading] = useState(true);

  // Modal for intern to update task status/notes
  const [activeModal, setActiveModal] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: 'Not Started', completionNotes: '' });
  const [evidenceFiles, setEvidenceFiles] = useState([]);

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
      console.error('Failed to load tasks data:', error);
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

  const getPriorityClass = (p) => `priority-${(p || 'medium').toLowerCase()}`;

  const getStatusClass = (s) => {
    if (s === 'In Progress' || s === 'Active' || s === 'Scheduled') return 'status-active';
    if (s === 'Completed') return 'status-completed';
    return 'status-pending';
  };

  const getProgressColor = (p) => p >= 75 ? 'var(--accent-green)' : p >= 50 ? 'var(--accent-amber)' : 'var(--accent-red)';

  const openUpdateModal = (task) => {
    setSelectedTask(task);
    setEvidenceFiles([]);
    setUpdateForm({
      status: task.status || 'Not Started',
      completionNotes: task.completionNotes || ''
    });
    setActiveModal('update-task');
  };

  const handleUpdateTaskSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    if (updateForm.status === 'Completed' && !selectedTask.evidence?.length && !evidenceFiles.length) {
      showToast('Attach a PDF or image as proof before completing this task.', 'error');
      return;
    }
    try {
      const taskId = selectedTask._id || selectedTask.id;
      if (evidenceFiles.length) await uploadTaskEvidence(taskId, evidenceFiles);
      await updateExistingTask(taskId, {
        status: updateForm.status,
        completionNotes: updateForm.completionNotes
      });
      showToast('Task updated successfully!', 'success');
      setActiveModal(null);
      setSelectedTask(null);
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Error updating task', 'error');
    }
  };

  const handleEvidenceDownload = async (taskId, evidence) => {
    try {
      const response = await downloadTaskEvidence(taskId, evidence.filename);
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = evidence.originalName || evidence.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (error) {
      showToast(await getEvidenceDownloadErrorMessage(error, 'Unable to download evidence'), 'error');
    }
  };

  const handleEvidenceSelection = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 5 || files.some((file) => file.size > 10 * 1024 * 1024)) {
      showToast('Choose up to 5 files, with each file no larger than 10 MB.', 'error');
      e.target.value = '';
      return;
    }
    setEvidenceFiles(files);
  };

  const renderEvidenceLinks = (task) => task.evidence?.length > 0 ? (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
      {task.evidence.map((evidence) => (
        <button
          key={evidence.filename}
          type="button"
          className="btn-sm"
          onClick={() => handleEvidenceDownload(task._id || task.id, evidence)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
        >
          <Download size={13} /> {evidence.originalName}
        </button>
      ))}
    </div>
  ) : '—';

  const renderTaskProgressItem = (task, interactive = false) => {
    const taskId = task._id || task.id;
    let progressVal = 0;
    if (task.status === 'Completed') progressVal = 100;
    else if (task.status === 'In Progress') progressVal = 50;

    return (
      <div key={taskId} className="task-progress-item">
        <div className="task-progress-header">
          <span className="task-title">{task.title}</span>
          <span className={`priority-badge ${getPriorityClass(task.priority)}`}>{task.priority}</span>
        </div>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-progress-bar-container">
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progressVal}%`, background: getProgressColor(progressVal) }}></div>
          </div>
          <span className="progress-text">{progressVal}%</span>
        </div>
        {task.completionNotes && (
          <div className="task-notes" style={{ marginTop: '8px', fontSize: '12px', opacity: 0.8, fontStyle: 'italic', color: 'var(--text-secondary)' }}>
            📝 Note: {task.completionNotes}
          </div>
        )}
        {task.marks != null && (
          <div className="task-notes" style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <strong>Mentor mark: {task.marks}/100</strong>
            {task.reviewComments && <p style={{ margin: '4px 0 0' }}>{task.reviewComments}</p>}
          </div>
        )}
        {task.evidence?.length > 0 && (
          <div className="task-notes" style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <strong>Submitted proof</strong>
            {renderEvidenceLinks(task)}
          </div>
        )}
        {interactive && task.status !== 'Completed' && (
          <div className="task-update-controls" style={{ marginTop: '12px' }}>
            <button className="btn-sm btn-primary-sm" onClick={() => openUpdateModal(task)}>
              Update Progress
            </button>
          </div>
        )}
        <div className="task-meta">
          <span className={`status-badge ${getStatusClass(task.status)}`}>{task.status}</span>
          <span className="task-deadline">{task.dueDate || task.deadline ? `Due: ${new Date(task.dueDate || task.deadline).toLocaleDateString()}` : ''}</span>
        </div>
      </div>
    );
  };

  const activeTasks = myTasks.filter((t) => t.status !== 'Completed');
  const completedTasks = myTasks.filter((t) => t.status === 'Completed');

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading task checklist...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">My Tasks</h1>
          <p className="dashboard-subtitle">Update your progress and complete assigned tasks</p>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={CheckSquare} label="Total Tasks" value={myTasks.length} color="var(--primary-royal)" />
        <StatCard icon={CheckSquare} label="Completed" value={completedTasks.length} color="var(--accent-green)" />
        <StatCard icon={CheckSquare} label="Active" value={activeTasks.length} color="var(--accent-amber)" />
        <StatCard icon={TrendingUp} label="My Progress" value={`${progressData.progress}%`} color="var(--accent-cyan)" />
      </section>

      <section className="data-section">
        <div className="section-header">
          <h2 className="section-title">Active Tasks Checklist</h2>
        </div>
        {activeTasks.length === 0 ? (
          <div className="empty-state">
            <CheckSquare className="empty-state-icon" size={38} />
            <p className="empty-state-text">No active tasks. You are all caught up!</p>
          </div>
        ) : (
          <div className="task-progress-list">
            {activeTasks.map((task) => renderTaskProgressItem(task, true))}
          </div>
        )}
      </section>

      {completedTasks.length > 0 && (
        <section className="data-section">
          <div className="section-header">
            <h2 className="section-title">Completed Tasks History</h2>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr><th>Task</th><th>Priority</th><th>Progress</th><th>Deadline</th><th>Completion Notes</th><th>Evidence</th><th>Mentor Review</th></tr>
              </thead>
              <tbody>
                {completedTasks.map((task) => {
                  const taskId = task._id || task.id;
                  return (
                    <tr key={taskId}>
                      <td className="task-name-cell" style={{ fontWeight: '600' }}>{task.title}</td>
                      <td><span className={`priority-badge ${getPriorityClass(task.priority)}`}>{task.priority}</span></td>
                      <td><span className="status-badge status-completed">100%</span></td>
                      <td className="date-cell">{task.dueDate || task.deadline ? new Date(task.dueDate || task.deadline).toLocaleDateString() : '—'}</td>
                      <td style={{ fontStyle: 'italic', fontSize: '13px', color: 'var(--text-secondary)' }}>{task.completionNotes || '—'}</td>
                      <td>{renderEvidenceLinks(task)}</td>
                      <td>{task.marks != null ? <><strong>{task.marks}/100</strong><div>{task.reviewComments || '—'}</div></> : 'Awaiting review'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeModal === 'update-task' && selectedTask && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>📝 Update Task Progress</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleUpdateTaskSubmit}>
              <div className="form-group">
                <label>Status</label>
                <select value={updateForm.status} onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Completion Notes</label>
                <textarea rows={3} placeholder="Enter completion details or progress notes..." value={updateForm.completionNotes} onChange={(e) => setUpdateForm({ ...updateForm, completionNotes: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Project Evidence (PDF or image)</label>
                <input type="file" accept=".pdf,image/jpeg,image/png,image/gif,image/webp" multiple onChange={handleEvidenceSelection} />
                <small>Up to 5 files, 10 MB each. Evidence is required to mark a task complete.</small>
                {evidenceFiles.length > 0 && <small>{evidenceFiles.map((file) => file.name).join(', ')}</small>}
              </div>
              <button type="submit" className="modal-submit-btn">Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default MyTasks;
