import React, { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import DashboardChart from '../components/DashboardChart';
import { useToast } from '../context/toastContextValue';
import {
  Users,
  GraduationCap,
  Link2,
  CheckSquare,
  MessageSquare,
  Calendar,
  Search,
  PlusCircle,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Trash2
} from 'lucide-react';
import {
  fetchMentors,
  fetchInterns,
  createMentor,
  createIntern,
  fetchAssignments,
  createAssignment
} from '../services/userService';
import {
  fetchTasks,
  createNewTask,
  updateExistingTask,
  removeTask
} from '../services/taskService';
import { fetchAdminProgress } from '../services/progressService';
import { fetchFeedback, removeFeedback } from '../services/feedbackService';
import { fetchMeetings, removeMeeting } from '../services/meetingService';

const AdminDashboard = () => {
  const { showToast } = useToast();
  const location = useLocation();
  const isTasksView = location.pathname.includes('/tasks');
  const isFeedbackView = location.pathname.includes('/feedback');
  const isMeetingsView = location.pathname.includes('/meetings');
  const isMentorsView = location.pathname.includes('/mentors');
  const isInternsView = location.pathname.includes('/interns');
  const isAssignmentsView = location.pathname.includes('/assignments');
  const isReportsView = location.pathname.includes('/reports');

  // ── States for async data ──
  const [mentors, setMentors] = useState([]);
  const [interns, setInterns] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [progressData, setProgressData] = useState({ totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0 });
  const [feedbackList, setFeedbackList] = useState([]);
  const [meetingList, setMeetingList] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Search states ──
  const [mentorSearch, setMentorSearch] = useState('');
  const [internSearch, setInternSearch] = useState('');
  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');
  const [feedbackSearch, setFeedbackSearch] = useState('');
  const [meetingSearch, setMeetingSearch] = useState('');

  // ── Pagination states ──
  const [mentorPage, setMentorPage] = useState(1);
  const [internPage, setInternPage] = useState(1);
  const [assignmentPage, setAssignmentPage] = useState(1);
  const [taskPage, setTaskPage] = useState(1);
  const [feedbackPage, setFeedbackPage] = useState(1);
  const [meetingPage, setMeetingPage] = useState(1);
  const itemsPerPage = 5;

  // ── Load live data ──
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [mentorsRes, internsRes, assignmentsRes, tasksRes, progressRes, feedbackRes, meetingsRes] = await Promise.all([
        fetchMentors(),
        fetchInterns(),
        fetchAssignments(),
        fetchTasks(),
        fetchAdminProgress(),
        fetchFeedback(),
        fetchMeetings()
      ]);
      setMentors(mentorsRes.data.mentors || []);
      setInterns(internsRes.data.interns || []);
      setAssignments(assignmentsRes.data.assignments || []);
      setTasks(tasksRes.data.tasks || []);
      setProgressData(progressRes.data || { totalTasks: 0, completedTasks: 0, pendingTasks: 0, progress: 0 });
      setFeedbackList(feedbackRes.data.feedback || []);
      setMeetingList(meetingsRes.data.meetings || []);
    } catch (error) {
      console.error('Failed to load admin dashboard data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const stats = {
    totalMentors: mentors.length,
    totalInterns: interns.length,
    activeAssignments: assignments.filter((a) => a.status === 'Active').length,
    pendingTasks: tasks.filter((t) => t.status === 'Pending' || t.status === 'Not Started' || t.status === 'In Progress').length,
  };

  // ── Modal state ──
  const [activeModal, setActiveModal] = useState(null);
  const closeModal = () => setActiveModal(null);

  // ── Form states ──
  const [mentorForm, setMentorForm] = useState({ name: '', email: '', department: '' });
  const [internForm, setInternForm] = useState({ name: '', email: '', project: '' });
  const [assignForm, setAssignForm] = useState({ mentor: '', intern: '', project: '' });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '', status: 'Not Started' });
  const [editingTaskId, setEditingTaskId] = useState(null);

  // ── Handlers ──
  const handleAddMentor = async (e) => {
    e.preventDefault();
    if (!mentorForm.name || !mentorForm.email) return;
    try {
      const response = await createMentor(mentorForm);
      const temporaryPassword = response.data.temporaryPassword;
      showToast(
        temporaryPassword ? `Mentor created. Temporary password: ${temporaryPassword}` : 'Mentor added successfully!',
        temporaryPassword ? 'warning' : 'success',
        15000
      );
      setMentorForm({ name: '', email: '', department: '' });
      closeModal();
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error adding mentor', 'error');
    }
  };

  const handleAddIntern = async (e) => {
    e.preventDefault();
    if (!internForm.name || !internForm.email) return;
    try {
      const response = await createIntern(internForm);
      const temporaryPassword = response.data.temporaryPassword;
      showToast(
        temporaryPassword ? `Intern created. Temporary password: ${temporaryPassword}` : 'Intern added successfully!',
        temporaryPassword ? 'warning' : 'success',
        15000
      );
      setInternForm({ name: '', email: '', project: '' });
      closeModal();
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error adding intern', 'error');
    }
  };

  const handleAssignMentor = async (e) => {
    e.preventDefault();
    if (!assignForm.mentor || !assignForm.intern) return;
    try {
      await createAssignment({
        mentorId: assignForm.mentor,
        internId: assignForm.intern,
        projectName: assignForm.project
      });
      showToast('Mentor assigned successfully!', 'success');
      setAssignForm({ mentor: '', intern: '', project: '' });
      closeModal();
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error assigning mentor', 'error');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.assignedTo) return;
    try {
      const selectedIntern = interns.find(i => (i._id || i.id) === taskForm.assignedTo);
      const assignment = assignments.find(a => {
        const aInternId = a.internId?._id || a.internId || a.intern;
        const formInternId = taskForm.assignedTo;
        return String(aInternId) === String(formInternId);
      });
      const mentorId = assignment ? (assignment.mentorId?._id || assignment.mentorId || assignment.mentor) : null;

      const payload = {
        title: taskForm.title,
        description: taskForm.description,
        internId: taskForm.assignedTo,
        assignedTo: selectedIntern ? selectedIntern.name : '',
        priority: taskForm.priority,
        dueDate: taskForm.deadline,
        status: taskForm.status,
        mentorId: mentorId || (mentors[0]?._id || mentors[0]?.id)
      };

      if (editingTaskId) {
        await updateExistingTask(editingTaskId, payload);
        showToast('Task updated successfully!', 'success');
        setEditingTaskId(null);
      } else {
        await createNewTask(payload);
        showToast('Task created successfully!', 'success');
      }
      setTaskForm({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '', status: 'Not Started' });
      closeModal();
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error saving task', 'error');
    }
  };

  const handleEditTask = (task) => {
    setEditingTaskId(task._id || task.id);
    const internIdVal = task.internId?._id || task.internId || '';
    setTaskForm({
      title: task.title,
      description: task.description || '',
      assignedTo: internIdVal,
      priority: task.priority || 'Medium',
      deadline: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
      status: task.status || 'Not Started'
    });
    setActiveModal('task');
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await removeTask(taskId);
      showToast('Task deleted successfully!', 'success');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Error deleting task', 'error');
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

  const openCreateTaskModal = () => {
    setEditingTaskId(null);
    setTaskForm({ title: '', description: '', assignedTo: '', priority: 'Medium', deadline: '', status: 'Not Started' });
    setActiveModal('task');
  };

  const getPriorityClass = (p) => `priority-${(p || 'medium').toLowerCase()}`;

  const getStatusClass = (status) => {
    switch (status) {
      case 'Active':
      case 'In Progress':
      case 'Scheduled':
        return 'status-active';
      case 'Pending':
      case 'Not Started':
        return 'status-pending';
      case 'Completed':
        return 'status-completed';
      case 'Cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  };

  const renderStars = (rating) => '⭐'.repeat(rating || 5);

  // ── Dynamic Chart Data ──
  const taskStatusChartData = React.useMemo(() => ({
    labels: ['Not Started', 'In Progress', 'Completed'],
    datasets: [{
      data: [
        tasks.filter((t) => t.status === 'Not Started' || t.status === 'Pending').length,
        tasks.filter((t) => t.status === 'In Progress' || t.status === 'Active').length,
        tasks.filter((t) => t.status === 'Completed').length
      ],
      backgroundColor: ['#F59E0B', '#06B6D4', '#10B981'],
      borderWidth: 0
    }]
  }), [tasks]);

  const meetingStatusChartData = React.useMemo(() => ({
    labels: ['Scheduled', 'Completed', 'Cancelled'],
    datasets: [{
      data: [
        meetingList.filter(m => m.status === 'Scheduled').length,
        meetingList.filter(m => m.status === 'Completed').length,
        meetingList.filter(m => m.status === 'Cancelled').length
      ],
      backgroundColor: ['#06B6D4', '#10B981', '#EF4444'],
      borderWidth: 0
    }]
  }), [meetingList]);

  const internProgressChartData = React.useMemo(() => ({
    labels: interns.map(i => i.name),
    datasets: [{
      label: 'Completion Progress (%)',
      data: interns.map(i => {
        const internTasks = tasks.filter(t => {
          const tInternId = t.internId?._id || t.internId || '';
          return String(tInternId) === String(i._id || i.id);
        });
        const total = internTasks.length;
        const completed = internTasks.filter(t => t.status === 'Completed').length;
        return total ? Math.round((completed / total) * 100) : 0;
      }),
      backgroundColor: '#06B6D4',
      borderWidth: 0
    }]
  }), [interns, tasks]);

  const mentorEngagementChartData = React.useMemo(() => ({
    labels: mentors.map(m => m.name),
    datasets: [{
      label: 'Engagement (Tasks + Feedback + Meetings)',
      data: mentors.map(m => {
        const mentorIdVal = m._id || m.id;
        const tasksCount = tasks.filter(t => String(t.mentorId?._id || t.mentorId || '') === String(mentorIdVal)).length;
        const feedbackCount = feedbackList.filter(f => String(f.mentorId?._id || f.mentorId || '') === String(mentorIdVal)).length;
        const meetingsCount = meetingList.filter(mt => String(mt.mentorId?._id || mt.mentorId || '') === String(mentorIdVal)).length;
        return tasksCount + feedbackCount + meetingsCount;
      }),
      backgroundColor: '#8B5CF6',
      borderWidth: 0
    }]
  }), [mentors, tasks, feedbackList, meetingList]);

  // ── Filtered & Paginated Entities ──
  const filteredMentors = mentors.filter(m => 
    m.name.toLowerCase().includes(mentorSearch.toLowerCase()) ||
    m.email.toLowerCase().includes(mentorSearch.toLowerCase()) ||
    (m.department && m.department.toLowerCase().includes(mentorSearch.toLowerCase()))
  );
  const paginatedMentors = filteredMentors.slice((mentorPage - 1) * itemsPerPage, mentorPage * itemsPerPage);

  const filteredInterns = interns.filter(i => 
    i.name.toLowerCase().includes(internSearch.toLowerCase()) ||
    i.email.toLowerCase().includes(internSearch.toLowerCase()) ||
    (i.project && i.project.toLowerCase().includes(internSearch.toLowerCase()))
  );
  const paginatedInterns = filteredInterns.slice((internPage - 1) * itemsPerPage, internPage * itemsPerPage);

  const filteredAssignments = assignments.filter(a => {
    const mentorName = a.mentorId?.name || a.mentorName || '';
    const internName = a.internId?.name || a.internName || '';
    const project = a.projectName || a.project || '';
    return mentorName.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
           internName.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
           project.toLowerCase().includes(assignmentSearch.toLowerCase());
  });
  const paginatedAssignments = filteredAssignments.slice((assignmentPage - 1) * itemsPerPage, assignmentPage * itemsPerPage);

  const filteredTasks = tasks.filter(t => {
    const title = t.title || '';
    const description = t.description || '';
    const assigned = t.internId?.name || t.assignedTo || '';
    return title.toLowerCase().includes(taskSearch.toLowerCase()) ||
           description.toLowerCase().includes(taskSearch.toLowerCase()) ||
           assigned.toLowerCase().includes(taskSearch.toLowerCase());
  });
  const paginatedTasks = filteredTasks.slice((taskPage - 1) * itemsPerPage, taskPage * itemsPerPage);

  const filteredFeedback = feedbackList.filter(f => {
    const internName = f.internId?.name || '';
    const mentorName = f.mentorId?.name || '';
    const comments = f.comments || '';
    return internName.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
           mentorName.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
           comments.toLowerCase().includes(feedbackSearch.toLowerCase());
  });
  const paginatedFeedback = filteredFeedback.slice((feedbackPage - 1) * itemsPerPage, feedbackPage * itemsPerPage);

  const filteredMeetings = meetingList.filter(m => {
    const internName = m.internId?.name || '';
    const mentorName = m.mentorId?.name || '';
    const agenda = m.agenda || '';
    return internName.toLowerCase().includes(meetingSearch.toLowerCase()) ||
           mentorName.toLowerCase().includes(meetingSearch.toLowerCase()) ||
           agenda.toLowerCase().includes(meetingSearch.toLowerCase());
  });
  const paginatedMeetings = filteredMeetings.slice((meetingPage - 1) * itemsPerPage, meetingPage * itemsPerPage);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '15px' }}>Loading platform data...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-layout fade-in">
      <Navbar />
      <Sidebar role="Admin" />
      
      <main className="dashboard-main">
        {/* ── TASKS VIEW ── */}
        {isTasksView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Task Management</h1>
                <p className="dashboard-subtitle">Create, edit, and monitor all intern assignments</p>
              </div>
              <div className="header-actions">
                <button className="btn-sm btn-primary-sm" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={openCreateTaskModal}>
                  <PlusCircle size={16} />
                  <span>Create Task</span>
                </button>
              </div>
            </header>

            <section className="stats-grid">
              <StatCard icon={CheckSquare} label="Total Tasks" value={tasks.length} color="var(--primary-royal)" />
              <StatCard icon={CheckSquare} label="Pending Tasks" value={tasks.filter(t => t.status !== 'Completed').length} color="var(--accent-amber)" />
              <StatCard icon={CheckSquare} label="Completed Tasks" value={tasks.filter(t => t.status === 'Completed').length} color="var(--accent-green)" />
            </section>

            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">All Platform Tasks</h2>
                <div style={{ display: 'flex', gap: '16px', flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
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
              </div>

              {filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <CheckSquare className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No tasks found matching your search query.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Task details</th>
                          <th>Assigned To</th>
                          <th>Priority</th>
                          <th>Status</th>
                          <th>Deadline</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedTasks.map((t) => {
                          const taskId = t._id || t.id;
                          const internName = t.internId?.name || t.assignedTo || '—';
                          return (
                            <tr key={taskId}>
                              <td className="task-name-cell">
                                <span style={{ fontWeight: '600' }}>{t.title}</span>
                                {t.description && <span className="task-description">{t.description}</span>}
                              </td>
                              <td>{internName}</td>
                              <td><span className={`priority-badge ${getPriorityClass(t.priority)}`}>{t.priority}</span></td>
                              <td><span className={`status-badge ${getStatusClass(t.status)}`}>{t.status}</span></td>
                              <td className="date-cell">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '—'}</td>
                              <td>
                                <div className="table-actions">
                                  <button className="btn-sm" onClick={() => handleEditTask(t)}>Edit</button>
                                  <button className="btn-sm btn-danger" onClick={() => handleDeleteTask(taskId)}>Delete</button>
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
          </>
        )}

        {/* ── FEEDBACK VIEW ── */}
        {isFeedbackView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Feedback Reviews</h1>
                <p className="dashboard-subtitle">Monitor mid-term and final performance feedback given by mentors</p>
              </div>
            </header>

            <section className="stats-grid">
              <StatCard icon={MessageSquare} label="Total Reviews" value={feedbackList.length} color="var(--primary-royal)" />
              <StatCard icon={MessageSquare} label="Weekly Reviews" value={feedbackList.filter(f => f.feedbackType === 'Weekly').length} color="var(--accent-cyan)" />
              <StatCard icon={MessageSquare} label="Final Reviews" value={feedbackList.filter(f => f.feedbackType === 'Final').length} color="var(--accent-green)" />
            </section>

            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">All Mentorship Appraisals</h2>
                <div style={{ display: 'flex', gap: '16px', flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <div className="search-input-wrapper">
                    <Search className="input-icon" size={16} />
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search reviews..."
                      value={feedbackSearch}
                      onChange={(e) => { setFeedbackSearch(e.target.value); setFeedbackPage(1); }}
                    />
                  </div>
                </div>
              </div>

              {filteredFeedback.length === 0 ? (
                <div className="empty-state">
                  <MessageSquare className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No feedback appraisals recorded yet.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Intern</th>
                          <th>Mentor</th>
                          <th>Type</th>
                          <th>Week</th>
                          <th>Rating</th>
                          <th>Comments</th>
                          <th>Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedFeedback.map((f) => {
                          const feedbackId = f._id || f.id;
                          const internName = f.internId?.name || '—';
                          const mentorName = f.mentorId?.name || '—';
                          return (
                            <tr key={feedbackId}>
                              <td style={{ fontWeight: '600' }}>{internName}</td>
                              <td>{mentorName}</td>
                              <td><span className={`status-badge ${f.feedbackType === 'Final' ? 'status-completed' : 'status-active'}`}>{f.feedbackType}</span></td>
                              <td>{f.week || '—'}</td>
                              <td><span style={{ color: '#fbbf24', letterSpacing: '2px' }}>{renderStars(f.rating)}</span></td>
                              <td style={{ maxWidth: '240px', whiteSpace: 'normal', fontSize: '13px', lineHeight: '1.4' }}>{f.comments}</td>
                              <td className="date-cell">{new Date(f.createdAt || Date.now()).toLocaleDateString()}</td>
                              <td>
                                <button className="btn-sm btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => handleDeleteFeedback(feedbackId)}>
                                  <Trash2 size={13} />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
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
          </>
        )}

        {/* ── MEETINGS VIEW ── */}
        {isMeetingsView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Mentorship Sessions</h1>
                <p className="dashboard-subtitle">Track, reschedule, and verify mentor-intern meetings</p>
              </div>
            </header>

            <section className="stats-grid">
              <StatCard icon={Calendar} label="Total Sessions" value={meetingList.length} color="var(--primary-royal)" />
              <StatCard icon={Calendar} label="Scheduled" value={meetingList.filter(m => m.status === 'Scheduled').length} color="var(--accent-cyan)" />
              <StatCard icon={Calendar} label="Completed" value={meetingList.filter(m => m.status === 'Completed').length} color="var(--accent-green)" />
            </section>

            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">All Mentorship Meetings</h2>
                <div style={{ display: 'flex', gap: '16px', flex: 1, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <div className="search-input-wrapper">
                    <Search className="input-icon" size={16} />
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search meetings..."
                      value={meetingSearch}
                      onChange={(e) => { setMeetingSearch(e.target.value); setMeetingPage(1); }}
                    />
                  </div>
                </div>
              </div>

              {filteredMeetings.length === 0 ? (
                <div className="empty-state">
                  <Calendar className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No scheduled meetings matches your search.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Intern</th>
                          <th>Mentor</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Agenda</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedMeetings.map((m) => {
                          const meetingId = m._id || m.id;
                          const internName = m.internId?.name || '—';
                          const mentorName = m.mentorId?.name || '—';
                          return (
                            <tr key={meetingId}>
                              <td style={{ fontWeight: '600' }}>{internName}</td>
                              <td>{mentorName}</td>
                              <td className="date-cell">{m.meetingDate ? new Date(m.meetingDate).toLocaleDateString() : '—'}</td>
                              <td>{m.meetingTime || '—'}</td>
                              <td>{m.agenda}</td>
                              <td><span className={`status-badge ${getStatusClass(m.status)}`}>{m.status}</span></td>
                              <td>
                                <button className="btn-sm btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '6px' }} onClick={() => handleDeleteMeeting(meetingId)}>
                                  <Trash2 size={13} />
                                  <span>Delete</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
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
          </>
        )}

        {/* ── MENTORS VIEW ── */}
        {isMentorsView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Mentor Registry</h1>
                <p className="dashboard-subtitle">Manage and monitor platform supervisors and departments</p>
              </div>
              <div className="header-actions">
                <button className="btn-sm btn-primary-sm" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setActiveModal('mentor')}>
                  <PlusCircle size={16} />
                  <span>Add Mentor</span>
                </button>
              </div>
            </header>

            <section className="stats-grid">
              <StatCard icon={Users} label="Total Mentors" value={mentors.length} color="var(--primary-royal)" />
              <StatCard icon={Users} label="Supervisors Active" value={mentors.length} color="var(--accent-green)" />
              <StatCard icon={Users} label="Unique Departments" value={new Set(mentors.map(m => m.department).filter(Boolean)).size} color="var(--accent-cyan)" />
            </section>

            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">All Registered Mentors</h2>
                <div className="search-input-wrapper">
                  <Search className="input-icon" size={16} />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search mentors..."
                    value={mentorSearch}
                    onChange={(e) => { setMentorSearch(e.target.value); setMentorPage(1); }}
                  />
                </div>
              </div>

              {filteredMentors.length === 0 ? (
                <div className="empty-state">
                  <Users className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No mentors matches your search query.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Department</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedMentors.map((m) => {
                          const mentorId = m._id || m.id;
                          return (
                            <tr key={mentorId}>
                              <td>
                                <div className="table-user">
                                  <div className="table-avatar mentor-avatar">{m.name.charAt(0)}</div>
                                  <span style={{ fontWeight: '600' }}>{m.name}</span>
                                </div>
                              </td>
                              <td>{m.email}</td>
                              <td><span className="project-tag">{m.department || 'General'}</span></td>
                              <td><span className="status-badge status-active">{m.role}</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
                    <button className="pagination-btn" onClick={() => setMentorPage(p => Math.max(1, p - 1))} disabled={mentorPage === 1}>
                      <ChevronLeft size={16} />
                    </button>
                    <span>Page {mentorPage} of {Math.ceil(filteredMentors.length / itemsPerPage)}</span>
                    <button className="pagination-btn" onClick={() => setMentorPage(p => Math.min(Math.ceil(filteredMentors.length / itemsPerPage), p + 1))} disabled={mentorPage >= Math.ceil(filteredMentors.length / itemsPerPage)}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {/* ── INTERNS VIEW ── */}
        {isInternsView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Intern Registry</h1>
                <p className="dashboard-subtitle">Manage and track student candidates and their projects</p>
              </div>
              <div className="header-actions">
                <button className="btn-sm btn-primary-sm" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setActiveModal('intern')}>
                  <PlusCircle size={16} />
                  <span>Add Intern</span>
                </button>
              </div>
            </header>

            <section className="stats-grid">
              <StatCard icon={GraduationCap} label="Total Interns" value={interns.length} color="var(--primary-royal)" />
              <StatCard icon={Link2} label="Assigned Projects" value={assignments.filter(a => a.status === 'Active').length} color="var(--accent-green)" />
              <StatCard icon={GraduationCap} label="Unassigned Candidates" value={Math.max(interns.length - assignments.filter(a => a.status === 'Active').length, 0)} color="var(--accent-amber)" />
            </section>

            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">All Registered Interns</h2>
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
                  <GraduationCap className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No interns matches your search query.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Project</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedInterns.map((i) => {
                          const internId = i._id || i.id;
                          return (
                            <tr key={internId}>
                              <td>
                                <div className="table-user">
                                  <div className="table-avatar intern-avatar">{i.name.charAt(0)}</div>
                                  <span style={{ fontWeight: '600' }}>{i.name}</span>
                                </div>
                              </td>
                              <td>{i.email}</td>
                              <td><span className="project-tag">{i.project || 'Unassigned'}</span></td>
                              <td><span className="status-badge status-pending">{i.role}</span></td>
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
        )}

        {/* ── ASSIGNMENTS VIEW ── */}
        {isAssignmentsView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Mentorship Assignments</h1>
                <p className="dashboard-subtitle">Pair interns with mentors and define the project scope</p>
              </div>
              <div className="header-actions">
                <button className="btn-sm btn-primary-sm" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setActiveModal('assign')}>
                  <PlusCircle size={16} />
                  <span>Assign Mentor</span>
                </button>
              </div>
            </header>

            <section className="stats-grid">
              <StatCard icon={Link2} label="Active Matches" value={assignments.filter(a => a.status === 'Active').length} color="var(--accent-green)" />
              <StatCard icon={Link2} label="Total Scopes Established" value={assignments.length} color="var(--primary-royal)" />
              <StatCard icon={CheckSquare} label="Tasks Linked" value={tasks.length} color="var(--accent-cyan)" />
            </section>

            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">Registry of Mapped Teams</h2>
                <div className="search-input-wrapper">
                  <Search className="input-icon" size={16} />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search assignments..."
                    value={assignmentSearch}
                    onChange={(e) => { setAssignmentSearch(e.target.value); setAssignmentPage(1); }}
                  />
                </div>
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="empty-state">
                  <Link2 className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No assignment pairings matches your search.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Mentor</th>
                          <th>Intern</th>
                          <th>Project Scope</th>
                          <th>Status</th>
                          <th>Date Mapped</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedAssignments.map((a) => {
                          const assignmentId = a._id || a.id;
                          const mentorName = a.mentorId?.name || a.mentorName || '—';
                          const internName = a.internId?.name || a.internName || '—';
                          return (
                            <tr key={assignmentId}>
                              <td>
                                <div className="table-user">
                                  <div className="table-avatar mentor-avatar">{mentorName.charAt(0)}</div>
                                  <span className="user-name">{mentorName}</span>
                                </div>
                              </td>
                              <td>
                                <div className="table-user">
                                  <div className="table-avatar intern-avatar">{internName.charAt(0)}</div>
                                  <span className="user-name">{internName}</span>
                                </div>
                              </td>
                              <td><span className="project-tag">{a.projectName || '—'}</span></td>
                              <td><span className={`status-badge ${getStatusClass(a.status)}`}>{a.status}</span></td>
                              <td className="date-cell">{new Date(a.createdAt || Date.now()).toLocaleDateString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
                    <button className="pagination-btn" onClick={() => setAssignmentPage(p => Math.max(1, p - 1))} disabled={assignmentPage === 1}>
                      <ChevronLeft size={16} />
                    </button>
                    <span>Page {assignmentPage} of {Math.ceil(filteredAssignments.length / itemsPerPage)}</span>
                    <button className="pagination-btn" onClick={() => setAssignmentPage(p => Math.min(Math.ceil(filteredAssignments.length / itemsPerPage), p + 1))} disabled={assignmentPage >= Math.ceil(filteredAssignments.length / itemsPerPage)}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </section>
          </>
        )}

        {/* ── REPORTS & ANALYTICS VIEW ── */}
        {isReportsView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">System Reports & Analytics</h1>
                <p className="dashboard-subtitle">Complete platform summary metrics, performance audits, and visual insights</p>
              </div>
            </header>

            {/* Comprehensive Metrics Grid */}
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              <StatCard icon={Users} label="Total Mentors" value={mentors.length} color="var(--primary-royal)" />
              <StatCard icon={GraduationCap} label="Total Interns" value={interns.length} color="#8B5CF6" />
              <StatCard icon={Link2} label="Total Assignments" value={assignments.length} color="var(--accent-cyan)" />
              <StatCard icon={CheckSquare} label="Total Tasks Published" value={tasks.length} color="var(--primary-dark)" />
              <StatCard icon={CheckSquare} label="Completed Tasks" value={tasks.filter(t => t.status === 'Completed').length} color="var(--accent-green)" />
              <StatCard icon={CheckSquare} label="Pending Tasks" value={tasks.filter(t => t.status !== 'Completed').length} color="var(--accent-amber)" />
              <StatCard icon={TrendingUp} label="Task Completion Rate" value={`${tasks.length ? Math.round((tasks.filter(t => t.status === 'Completed').length / tasks.length) * 100) : 0}%`} color="var(--accent-green)" />
              <StatCard icon={MessageSquare} label="Feedback Appraisals" value={feedbackList.length} color="#EC4899" />
              <StatCard icon={Calendar} label="Meetings Logged" value={meetingList.length} color="#F59E0B" />
            </section>

            {/* Visual Analytics Charts Grid */}
            <div className="dashboard-grid-2" style={{ marginBottom: '24px' }}>
              <section className="chart-card">
                <h3 className="section-title" style={{ marginBottom: '16px' }}>Task Status Distribution</h3>
                <div className="chart-container-inner" style={{ height: '300px', position: 'relative' }}>
                  <DashboardChart type="doughnut" data={taskStatusChartData} />
                </div>
              </section>

              <section className="chart-card">
                <h3 className="section-title" style={{ marginBottom: '16px' }}>Meeting Engagement Ratios</h3>
                <div className="chart-container-inner" style={{ height: '300px', position: 'relative' }}>
                  <DashboardChart type="pie" data={meetingStatusChartData} />
                </div>
              </section>
            </div>

            <div className="dashboard-grid-2" style={{ marginBottom: '24px' }}>
              <section className="chart-card">
                <h3 className="section-title" style={{ marginBottom: '16px' }}>Candidate Task Progress</h3>
                <div className="chart-container-inner" style={{ height: '320px', position: 'relative' }}>
                  {interns.length === 0 ? (
                    <div className="empty-state">No candidates to show.</div>
                  ) : (
                    <DashboardChart type="bar" data={internProgressChartData} options={{ scales: { y: { beginAtZero: true, max: 100 } } }} />
                  )}
                </div>
              </section>

              <section className="chart-card">
                <h3 className="section-title" style={{ marginBottom: '16px' }}>Supervisor Activity Engagement</h3>
                <div className="chart-container-inner" style={{ height: '320px', position: 'relative' }}>
                  {mentors.length === 0 ? (
                    <div className="empty-state">No mentors to show.</div>
                  ) : (
                    <DashboardChart type="bar" data={mentorEngagementChartData} options={{ scales: { y: { beginAtZero: true } } }} />
                  )}
                </div>
              </section>
            </div>
          </>
        )}

        {/* ── CORE DASHBOARD VIEW ── */}
        {!isTasksView && !isFeedbackView && !isMeetingsView && !isMentorsView && !isInternsView && !isAssignmentsView && !isReportsView && (
          <>
            <header className="dashboard-header">
              <div>
                <h1 className="dashboard-title">Corporate Administrator</h1>
                <p className="dashboard-subtitle">Centralized tracking and metrics suite</p>
              </div>
              <div className="header-actions">
                <span className="header-date">
                  📅 {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
              </div>
            </header>

            {/* Core Metrics */}
            <section className="stats-grid">
              <StatCard icon={Users} label="Total Mentors" value={stats.totalMentors} color="var(--primary-royal)" />
              <StatCard icon={GraduationCap} label="Total Interns" value={stats.totalInterns} color="#8B5CF6" />
              <StatCard icon={Link2} label="Assignments" value={stats.activeAssignments} color="var(--accent-cyan)" />
              <StatCard icon={TrendingUp} label="Platform Progress" value={`${progressData.progress}%`} color="var(--accent-green)" />
            </section>

            {/* Visual Analytics Grid */}
            <div className="dashboard-grid-2">
              <section className="chart-card">
                <h3 className="section-title" style={{ marginBottom: '16px' }}>Task Status Distribution</h3>
                <div className="chart-container-inner">
                  <DashboardChart type="doughnut" data={taskStatusChartData} />
                </div>
              </section>

              <section className="chart-card">
                <h3 className="section-title" style={{ marginBottom: '16px' }}>Meetings Status</h3>
                <div className="chart-container-inner">
                  <DashboardChart type="pie" data={meetingStatusChartData} />
                </div>
              </section>
            </div>

            {/* Overall Progress Progress Bar */}
            <section className="data-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontWeight: '600', fontSize: '15px', color: 'var(--primary-dark)' }}>Platform Performance & Goal Completion</span>
                <span style={{ fontWeight: '700', color: 'var(--accent-green)' }}>{progressData.progress}%</span>
              </div>
              <div className="progress-bar-bg" style={{ height: '12px' }}>
                <div className="progress-bar-fill" style={{ width: `${progressData.progress}%`, background: 'var(--accent-green)' }}></div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="quick-actions">
              <h2 className="section-title">Quick Actions Panel</h2>
              <div className="actions-grid">
                <button className="action-btn action-assign" onClick={() => setActiveModal('assign')}>
                  <Link2 size={18} />
                  <span>Assign Mentor</span>
                </button>
                <button className="action-btn action-add-mentor" onClick={() => setActiveModal('mentor')}>
                  <Users size={18} />
                  <span>Add Mentor</span>
                </button>
                <button className="action-btn action-add-intern" onClick={() => setActiveModal('intern')}>
                  <GraduationCap size={18} />
                  <span>Add Intern</span>
                </button>
                <button className="action-btn action-create-task" onClick={openCreateTaskModal}>
                  <CheckSquare size={18} />
                  <span>Create Task</span>
                </button>
              </div>
            </section>

            {/* Main Registry tables */}
            <section className="data-section">
              <div className="table-toolbar">
                <h2 className="section-title">Recent Assignees</h2>
                <div className="search-input-wrapper">
                  <Search className="input-icon" size={16} />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search assignments..."
                    value={assignmentSearch}
                    onChange={(e) => { setAssignmentSearch(e.target.value); setAssignmentPage(1); }}
                  />
                </div>
              </div>

              {filteredAssignments.length === 0 ? (
                <div className="empty-state">
                  <Link2 className="empty-state-icon" size={38} />
                  <p className="empty-state-text">No active mentorship matches found.</p>
                </div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Mentor</th>
                          <th>Intern</th>
                          <th>Project</th>
                          <th>Status</th>
                          <th>Date Assigned</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedAssignments.map((a) => {
                          const assignmentId = a._id || a.id;
                          const mentorName = a.mentorId?.name || a.mentorName || '—';
                          const internName = a.internId?.name || a.internName || '—';
                          return (
                            <tr key={assignmentId}>
                              <td>
                                <div className="table-user">
                                  <div className="table-avatar mentor-avatar">{mentorName.charAt(0)}</div>
                                  <span className="user-name">{mentorName}</span>
                                </div>
                              </td>
                              <td>
                                <div className="table-user">
                                  <div className="table-avatar intern-avatar">{internName.charAt(0)}</div>
                                  <span className="user-name">{internName}</span>
                                </div>
                              </td>
                              <td><span className="project-tag">{a.projectName || '—'}</span></td>
                              <td><span className={`status-badge ${getStatusClass(a.status)}`}>{a.status}</span></td>
                              <td className="date-cell">{new Date(a.createdAt || Date.now()).toLocaleDateString()}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <div className="pagination-controls" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
                    <button className="pagination-btn" onClick={() => setAssignmentPage(p => Math.max(1, p - 1))} disabled={assignmentPage === 1}>
                      <ChevronLeft size={16} />
                    </button>
                    <span>Page {assignmentPage} of {Math.ceil(filteredAssignments.length / itemsPerPage)}</span>
                    <button className="pagination-btn" onClick={() => setAssignmentPage(p => Math.min(Math.ceil(filteredAssignments.length / itemsPerPage), p + 1))} disabled={assignmentPage >= Math.ceil(filteredAssignments.length / itemsPerPage)}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>

      {/* ── MODALS ── */}
      {activeModal === 'mentor' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Mentor Profile</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleAddMentor}>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" placeholder="e.g. John Doe" value={mentorForm.name} onChange={(e) => setMentorForm({ ...mentorForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Corporate Email *</label>
                <input type="email" placeholder="e.g. john@mentortrack.com" value={mentorForm.email} onChange={(e) => setMentorForm({ ...mentorForm, email: e.target.value })} required />
              </div>

              <div className="form-group">
                <label>Department</label>
                <input type="text" placeholder="e.g. Cloud & Infrastructure" value={mentorForm.department} onChange={(e) => setMentorForm({ ...mentorForm, department: e.target.value })} />
              </div>
              <button type="submit" className="modal-submit-btn">Register Mentor</button>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'intern' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Intern Profile</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form className="modal-form" onSubmit={handleAddIntern}>
              <div className="form-group">
                <label>Full Name *</label>
                <input type="text" placeholder="e.g. Vishnu Mohan" value={internForm.name} onChange={(e) => setInternForm({ ...internForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Corporate Email *</label>
                <input type="email" placeholder="e.g. vishnu@mentortrack.com" value={internForm.email} onChange={(e) => setInternForm({ ...internForm, email: e.target.value })} required />
              </div>

              <div className="form-group">
                <label>Assigned Project</label>
                <input type="text" placeholder="e.g. AI Engine" value={internForm.project} onChange={(e) => setInternForm({ ...internForm, project: e.target.value })} />
              </div>
              <button type="submit" className="modal-submit-btn">Register Intern</button>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'assign' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Assign Intern Mentorship</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            {mentors.length === 0 || interns.length === 0 ? (
              <div className="modal-empty-msg">
                <p>⚠️ Please register at least one mentor and one intern first.</p>
              </div>
            ) : (
              <form className="modal-form" onSubmit={handleAssignMentor}>
                <div className="form-group">
                  <label>Select Mentor *</label>
                  <select value={assignForm.mentor} onChange={(e) => setAssignForm({ ...assignForm, mentor: e.target.value })} required>
                    <option value="">— Select Mentor —</option>
                    {mentors.map((m) => (
                      <option key={m._id || m.id} value={m._id || m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Select Intern *</label>
                  <select value={assignForm.intern} onChange={(e) => setAssignForm({ ...assignForm, intern: e.target.value })} required>
                    <option value="">— Select Intern —</option>
                    {interns.map((i) => (
                      <option key={i._id || i.id} value={i._id || i.id}>{i.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Project Scope</label>
                  <input type="text" placeholder="e.g. Intern Onboarding Suite" value={assignForm.project} onChange={(e) => setAssignForm({ ...assignForm, project: e.target.value })} />
                </div>
                <button type="submit" className="modal-submit-btn">Establish Assignment</button>
              </form>
            )}
          </div>
        </div>
      )}

      {activeModal === 'task' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingTaskId ? 'Edit Task Details' : 'Create Intern Task'}</h3>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            {interns.length === 0 ? (
              <div className="modal-empty-msg">
                <p>⚠️ Register an intern before creating a task.</p>
              </div>
            ) : (
              <form className="modal-form" onSubmit={handleCreateTask}>
                <div className="form-group">
                  <label>Task Title *</label>
                  <input type="text" placeholder="e.g. Design REST APIs" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={3} placeholder="Task expectations..." value={taskForm.description} onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Assignee (Intern) *</label>
                  <select value={taskForm.assignedTo} onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })} required>
                    <option value="">— Select Intern —</option>
                    {interns.map((i) => (
                      <option key={i._id || i.id} value={i._id || i.id}>{i.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label>Priority</label>
                    <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label>Status</label>
                    <select value={taskForm.status} onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}>
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Due Date</label>
                  <input type="date" value={taskForm.deadline} onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })} />
                </div>
                <button type="submit" className="modal-submit-btn">{editingTaskId ? 'Save Task' : 'Publish Task'}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
