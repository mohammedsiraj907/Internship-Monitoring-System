import * as api from './api';
import * as local from './dataService';

const isDemoMode = () => {
  const token = localStorage.getItem('token');
  return !token || token.startsWith('demo-token-');
};

export const fetchAdminProgress = async () => {
  if (isDemoMode()) {
    const tasks = local.getTasks();
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = Math.max(totalTasks - completedTasks, 0);
    const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    return {
      data: {
        totalTasks,
        completedTasks,
        pendingTasks,
        progress
      }
    };
  }
  return api.getAdminProgress();
};

export const fetchMentorProgress = async (mentorId) => {
  if (isDemoMode()) {
    const tasks = local.getTasks().filter(t => t.mentorId === mentorId);
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = Math.max(totalTasks - completedTasks, 0);
    const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Intern progress list
    const assignments = local.getAssignments().filter(a => a.mentorId === mentorId && a.status === 'Active');
    const interns = local.getInterns();
    const internProgress = assignments.map(a => {
      const intern = interns.find(i => i.id === a.internId || i.name === a.internName);
      if (!intern) return null;
      const internTasks = local.getTasks().filter(t => t.mentorId === mentorId && (t.internId === intern.id || t.assignedTo === intern.name));
      const total = internTasks.length;
      const completed = internTasks.filter(t => t.status === 'Completed').length;
      const pct = total ? Math.round((completed / total) * 100) : 0;
      return {
        internId: intern.id,
        internName: intern.name,
        totalTasks: total,
        completedTasks: completed,
        progress: pct
      };
    }).filter(Boolean);

    return {
      data: {
        totalTasks,
        completedTasks,
        pendingTasks,
        progress,
        internProgress
      }
    };
  }
  return api.getMentorProgress(mentorId);
};

export const fetchInternProgress = async (internId) => {
  if (isDemoMode()) {
    const tasks = local.getTasks().filter(t => t.internId === internId);
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const pendingTasks = Math.max(totalTasks - completedTasks, 0);
    const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Upcoming deadlines: non-completed tasks sorted by due date
    const upcomingDeadlines = tasks
      .filter(t => t.status !== 'Completed')
      .sort((a, b) => {
        const dateA = new Date(a.dueDate || a.deadline || '9999-12-31');
        const dateB = new Date(b.dueDate || b.deadline || '9999-12-31');
        return dateA - dateB;
      })
      .slice(0, 5);

    return {
      data: {
        totalTasks,
        completedTasks,
        pendingTasks,
        progress,
        upcomingDeadlines
      }
    };
  }
  return api.getInternProgress(internId);
};
