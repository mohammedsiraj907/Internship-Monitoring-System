// localStorage-based data service
// All data starts empty — no demo/fake data preloaded

const KEYS = {
  mentors: 'mentortrack_mentors',
  interns: 'mentortrack_interns',
  assignments: 'mentortrack_assignments',
  tasks: 'mentortrack_tasks',
  feedback: 'mentortrack_feedback',
  meetings: 'mentortrack_meetings',
};

// ── Initialize empty arrays if not present ──
const initData = () => {
  Object.values(KEYS).forEach((key) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify([]));
    }
  });
};

// Run on import
initData();

// ── Generic helpers ──
const getAll = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

const saveAll = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

const generateId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const getLoggedInUser = () => {
  try {
    return JSON.parse(localStorage.getItem('mentortrack_loggedInUser'));
  } catch {
    return null;
  }
};

// ── Mentors ──
export const getMentors = () => getAll(KEYS.mentors);

export const addMentor = ({ name, email, department }) => {
  const mentors = getMentors();
  const newMentor = {
    id: generateId(),
    name,
    email,
    department: department || '',
    role: "mentor"
  };
  mentors.push(newMentor);
  saveAll(KEYS.mentors, mentors);
  return newMentor;
};

// ── Interns ──
export const getInterns = () => getAll(KEYS.interns);

export const addIntern = ({ name, email, project }) => {
  const interns = getInterns();
  const newIntern = {
    id: generateId(),
    name,
    email,
    project: project || '',
    role: "intern"
  };
  interns.push(newIntern);
  saveAll(KEYS.interns, interns);
  return newIntern;
};

// ── Assignments ──
export const getAssignments = () => getAll(KEYS.assignments);

export const assignMentor = ({ mentor: mentorName, intern: internName, project }) => {
  const assignments = getAssignments();
  const mentors = getMentors();
  const interns = getInterns();
  
  const mentor = mentors.find(m => m.name === mentorName);
  const intern = interns.find(i => i.name === internName);

  if (!mentor || !intern) return null;

  const newAssignment = {
    id: generateId(),
    mentorId: mentor.id,
    mentorName: mentor.name,
    mentorEmail: mentor.email,
    internId: intern.id,
    internName: intern.name,
    internEmail: intern.email,
    project: project || '',
    status: 'Active',
    date: new Date().toLocaleDateString("en-GB")
  };
  assignments.push(newAssignment);
  saveAll(KEYS.assignments, assignments);
  return newAssignment;
};

// ── Tasks ──
export const getTasks = () => getAll(KEYS.tasks);

export const createTask = ({ title, description, assignedTo: internName, priority, deadline, mentorName }) => {
  const tasks = getTasks();
  const interns = getInterns();
  const assignments = getAssignments();
  const mentors = getMentors();
  
  const intern = interns.find(i => i.name === internName);
  const mentor = mentors.find(m => m.name === mentorName);
  
  const assignment = assignments.find(a => a.internId === intern?.id);

  const newTask = {
    id: generateId(),
    title,
    description: description || '',
    mentorId: mentor ? mentor.id : (assignment ? assignment.mentorId : ''),
    internId: intern ? intern.id : '',
    assignmentId: assignment ? assignment.id : '',
    status: 'Pending',
    dueDate: deadline || '',
    priority: priority || 'Medium',
    assignedTo: internName, // Keep for backward compatibility with older components
    progress: 0,
    createdAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  saveAll(KEYS.tasks, tasks);
  return newTask;
};

export const updateTask = (id, updates) => {
  const tasks = getTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const updated = { ...tasks[index], ...updates };

  if (updates.progress !== undefined) {
    if (updates.progress >= 100) {
      updated.progress = 100;
      updated.status = 'Completed';
    } else if (updates.progress > 0 && updated.status === 'Pending') {
      updated.status = 'Active';
    }
  }

  if (updates.status === 'Completed') {
    updated.progress = 100;
  } else if (updates.status === 'Pending') {
    updated.progress = 0;
  }

  tasks[index] = updated;
  saveAll(KEYS.tasks, tasks);
  return updated;
};

export const deleteTask = (id) => {
  const tasks = getTasks();
  const filtered = tasks.filter((t) => t.id !== id);
  if (filtered.length === tasks.length) return false;
  saveAll(KEYS.tasks, filtered);
  return true;
};

// ── Feedback ──
export const getFeedback = () => getAll(KEYS.feedback);

export const saveFeedback = ({ mentorId, internId, week, rating, comments, feedbackType }) => {
  const feedbacks = getFeedback();
  const newFeedback = {
    id: generateId(),
    mentorId,
    internId,
    week: week || '',
    rating: Number(rating),
    comments,
    feedbackType: feedbackType || 'Weekly',
    createdAt: new Date().toISOString()
  };
  feedbacks.push(newFeedback);
  saveAll(KEYS.feedback, feedbacks);
  return newFeedback;
};

export const updateFeedback = (id, updates) => {
  const feedbacks = getFeedback();
  const index = feedbacks.findIndex((f) => f.id === id);
  if (index === -1) return null;
  const updated = { ...feedbacks[index], ...updates };
  feedbacks[index] = updated;
  saveAll(KEYS.feedback, feedbacks);
  return updated;
};

export const deleteFeedback = (id) => {
  const feedbacks = getFeedback();
  const filtered = feedbacks.filter((f) => f.id !== id);
  if (filtered.length === feedbacks.length) return false;
  saveAll(KEYS.feedback, filtered);
  return true;
};

// ── Meetings ──
export const getMeetings = () => getAll(KEYS.meetings);

export const saveMeeting = ({ mentorId, internId, meetingDate, meetingTime, agenda, meetingLink }) => {
  const meetings = getMeetings();
  const newMeeting = {
    id: generateId(),
    mentorId,
    internId,
    meetingDate: meetingDate || new Date().toISOString().split('T')[0],
    meetingTime: meetingTime || '',
    agenda,
    status: 'Scheduled',
    meetingLink: meetingLink || '',
    createdAt: new Date().toISOString()
  };
  meetings.push(newMeeting);
  saveAll(KEYS.meetings, meetings);
  return newMeeting;
};

export const updateMeeting = (id, updates) => {
  const meetings = getMeetings();
  const index = meetings.findIndex((m) => m.id === id);
  if (index === -1) return null;
  const updated = { ...meetings[index], ...updates };
  meetings[index] = updated;
  saveAll(KEYS.meetings, meetings);
  return updated;
};

export const deleteMeeting = (id) => {
  const meetings = getMeetings();
  const filtered = meetings.filter((m) => m.id !== id);
  if (filtered.length === meetings.length) return false;
  saveAll(KEYS.meetings, filtered);
  return true;
};

// Aliases and additional helpers for local data simulation
export const saveMentor = addMentor;
export const saveIntern = addIntern;
export const saveAssignment = assignMentor;

export const getTaskById = (id) => {
  return getTasks().find(t => t.id === id);
};

export const saveTask = (taskData) => {
  const tasks = getTasks();
  const newTask = {
    id: generateId(),
    title: taskData.title,
    description: taskData.description || '',
    mentorId: taskData.mentorId || '',
    internId: taskData.internId || taskData.assignedTo || '',
    status: taskData.status || 'Pending',
    dueDate: taskData.dueDate || taskData.deadline || '',
    priority: taskData.priority || 'Medium',
    assignedTo: taskData.assignedTo || '',
    progress: 0,
    createdAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  saveAll(KEYS.tasks, tasks);
  return newTask;
};
