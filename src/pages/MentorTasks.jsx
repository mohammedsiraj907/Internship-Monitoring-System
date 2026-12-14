import { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import { useToast } from '../context/toastContextValue';
import { getLoggedInUser } from '../services/dataService';
import { fetchMentorInterns } from '../services/userService';
import { fetchTasks, createNewTask, updateExistingTask, downloadTaskEvidence, getEvidenceDownloadErrorMessage } from '../services/taskService';
import { 
  Users, 
  CheckSquare, 
  PlusCircle, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Download
} from 'lucide-react';

const MentorTasks = () => {
  const { showToast } = useToast();
  const [allTasks, setAllTasks] = useState([]);
  const [allInterns, setAllInterns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [taskSearch, setTaskSearch] = useState('');
  const [taskPage, setTaskPage] = useState(1);
  const itemsPerPage = 5;

  const [activeModal, setActiveModal] = useState(null);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '' });
  const [reviewingTask, setReviewingTask] = useState(null);
  const [reviewForm, setReviewForm] = useState({ marks: '', reviewComments: '' });

  const loggedInUser = getLoggedInUser() || {};
  const currentMentorId = loggedInUser.id || loggedInUser._id;

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, internsRes] = await Promise.all([
        fetchTasks(),
        fetchMentorInterns()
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
    } catch (error) {
      console.error('Failed to load mentor tasks data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentMentorId]);

  const myInterns = allInterns;

  const myTasks = allTasks.filter((t) => {
    const tMentorId = t.mentorId?._id || t.mentorId || '';
    return String(tMentorId) === String(currentMentorId);
  });

  const stats = {
    myInterns: myInterns.length,
    activeTasks: myTasks.filter((t) => t.status === 'Active' || t.status === 'Pending' || t.status === 'In Progress' || t.status === 'Not Started').length,
    completedTasks: myTasks.filter((t) => t.status === 'Completed').length,
  };

  const getStatusClass = (s) => {
    if (s === 'Active' || s === 'In Progress' || s === 'Scheduled') return 'status-active';
    if (s === 'Completed') return 'status-completed';
    if (s === 'Cancelled') return 'status-cancelled';
    return 'status-pending';
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.assignedTo) return;
    try {
      const selectedIntern = allInterns.find(i => (i._id || i.id) === taskForm.assignedTo);
      await createNewTask({
        title: taskForm.title,
        description: taskForm.description,
        internId: taskForm.assignedTo,
        assignedTo: selectedIntern ? selectedIntern.name : '',
        priority: taskForm.priority,
        dueDate: taskForm.deadline,
        mentorId: currentMentorId,
        status: 'Not Started'
      });
      showToast('Task created successfully!', 'success');
      setTaskForm({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '' });
      setActiveModal(null);
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error creating task', 'error');
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await updateExistingTask(taskId, { status });
      showToast('Task status updated successfully!', 'success');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error updating task status', 'error');
    }
  };

  const openTaskReview = (task) => {
    setReviewingTask(task);
    setReviewForm({ marks: task.marks ?? '', reviewComments: task.reviewComments || '' });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewingTask || reviewForm.marks === '') return;
    try {
      await updateExistingTask(reviewingTask._id || reviewingTask.id, {
        marks: Number(reviewForm.marks),
        reviewComments: reviewForm.reviewComments
      });
      showToast('Task review saved successfully!', 'success');
      setReviewingTask(null);
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving task review', 'error');
    }
  };

  const handleEvidenceDownload = async (task, evidence) => {
    try {
      const response = await downloadTaskEvidence(task._id || task.id, evidence.filename);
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

  const filteredTasks = myTasks.filter(t => {
    const title = t.title || '';
    const assigned = t.internId?.name || t.assignedTo || '';
    return title.toLowerCase().includes(taskSearch.toLowerCase()) ||
           assigned.toLowerCase().includes(taskSearch.toLowerCase());
  });
  const paginatedTasks = filteredTasks.slice((taskPage - 1) * itemsPerPage, taskPage * itemsPerPage);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading tasks...</p>
      </div>
    );
  }

  return (
    <>
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Intern Tasks</h1>
          <p className="dashboard-subtitle">Deploy and manage tasks for your assigned team</p>
        </div>
        <div className="header-actions">
          <button className="btn-sm btn-primary-sm" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setActiveModal('task')} disabled={myInterns.length === 0}>
            <PlusCircle size={16} />
            <span>Create Task</span>
          </button>
        </div>
      </header>

      <section className="stats-grid">
        <StatCard icon={CheckSquare} label="Active Tasks" value={stats.activeTasks} color="var(--primary-royal)" />
        <StatCard icon={CheckSquare} label="Completed Tasks" value={stats.completedTasks} color="var(--accent-green)" />
        <StatCard icon={Users} label="Assigned Interns" value={stats.myInterns} color="#8B5CF6" />
      </section>

      <section className="data-section">
        <div className="table-toolbar">
          <h2 className="section-title">All Intern Tasks</h2>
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
            <p className="empty-state-text">No tasks assigned to your interns yet.</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Task Title</th>
                    <th>Assigned To</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Deadline</th>
                    <th>Change Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTasks.map((t) => {
                    const taskId = t._id || t.id;
                    const name = t.internId?.name || t.assignedTo || '—';
                    return (
                      <tr key={taskId}>
                        <td className="task-name-cell">
                          <span style={{ fontWeight: 600 }}>{t.title}</span>
                          {t.description && <span className="task-description">{t.description}</span>}
                        </td>
                        <td>{name}</td>
                        <td><span className={`priority-badge priority-${t.priority?.toLowerCase()}`}>{t.priority}</span></td>
                        <td><span className={`status-badge ${getStatusClass(t.status)}`}>{t.status}</span></td>
                        <td className="date-cell">{t.dueDate || t.deadline ? new Date(t.dueDate || t.deadline).toLocaleDateString() : '—'}</td>
                        <td>
                          <select
                            className="status-select"
                            value={t.status}
                            onChange={(e) => handleStatusChange(taskId, e.target.value)}
                          >
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                          <div style={{ marginTop: '8px', minWidth: '140px' }}>
                            <small style={{ display: 'block', marginBottom: '4px' }}>
                              {t.marks != null ? `Mark: ${t.marks}/100` : 'Awaiting review'}
                            </small>
                            {t.evidence?.length > 0 && t.evidence.map((evidence) => (
                              <button
                                key={evidence.filename}
                                type="button"
                                className="btn-sm"
                                onClick={() => handleEvidenceDownload(t, evidence)}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', margin: '2px' }}
                              >
                                <Download size={12} /> {evidence.originalName}
                              </button>
                            ))}
                            <button
                              type="button"
                              className="btn-sm btn-primary-sm"
                              onClick={() => openTaskReview(t)}
                              disabled={!t.evidence?.length}
                              title={!t.evidence?.length ? 'Waiting for the intern to submit evidence' : 'Review submitted work'}
                              style={{ display: 'block', marginTop: '5px' }}
                            >
                              {t.marks != null ? 'Edit review' : 'Mark work'}
                            </button>
                          </div>
                        </td>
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

      {/* Task Modal */}
      {activeModal === 'task' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create Task</h3>
              <button className="modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleCreateTask}>
              <div className="form-group">
                <label>Task Title *</label>
                <input type="text" placeholder="e.g. Design Landing Page" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows={3} placeholder="Task expectations..." value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Assign To (Intern) *</label>
                <select value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })} required>
                  <option value="">— Select Intern —</option>
                  {myInterns.map((i) => (
                    <option key={i._id || i.id} value={i._id || i.id}>{i.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input type="date" value={taskForm.deadline} onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })} />
              </div>
              <button type="submit" className="modal-submit-btn">Publish Task</button>
            </form>
          </div>
        </div>
      )}

      {reviewingTask && (
        <div className="modal-overlay" onClick={() => setReviewingTask(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Review: {reviewingTask.title}</h3>
              <button className="modal-close" onClick={() => setReviewingTask(null)}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label>Mark (0–100) *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={reviewForm.marks}
                  onChange={(e) => setReviewForm({ ...reviewForm, marks: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Review comments</label>
                <textarea rows={4} value={reviewForm.reviewComments} onChange={(e) => setReviewForm({ ...reviewForm, reviewComments: e.target.value })} placeholder="Feedback on the submitted work..." />
              </div>
              <button type="submit" className="modal-submit-btn">Save Review</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default MentorTasks;
