import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://backend-7aax.onrender.com',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const loginUser = (credentials) => API.post('/auth/login', credentials);
export const registerUser = (data) => API.post('/auth/register', data);
export const resetPasswordUser = (data) => API.post('/auth/reset-password', data);

// Admin
export const getAllMentors = () => API.get('/admin/mentors');
export const getAllInterns = () => API.get('/admin/interns');
export const getAssignments = () => API.get('/admin/assignments');
export const assignMentor = (data) => API.post('/admin/assign-mentor', data);
export const addMentor = (data) => API.post('/admin/add-mentor', data);
export const addIntern = (data) => API.post('/admin/add-intern', data);
export const createTask = (data) => API.post('/admin/create-task', data);
export const getAdminStats = () => API.get('/admin/stats');

// Mentor
export const getMentorInterns = () => API.get('/mentor/interns');
export const getMentorTasks = () => API.get('/mentor/tasks');
export const getMentorStats = () => API.get('/mentor/stats');
export const getMentorMeetings = () => API.get('/mentor/meetings');

// Intern
export const getInternTasks = () => API.get('/intern/tasks');
export const getInternMentor = () => API.get('/intern/mentor');
export const getInternStats = () => API.get('/intern/stats');
export const getInternAnnouncements = () => API.get('/intern/announcements');

// Tasks
export const getTasks = () => API.get('/tasks');
export const getTaskById = (id) => API.get(`/tasks/${id}`);
export const createGeneralTask = (data) => API.post('/tasks', data);
export const updateTask = (id, data) => API.put(`/tasks/${id}`, data);
export const uploadTaskEvidence = (id, files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append('evidence', file));
  return API.post(`/tasks/${id}/evidence`, formData);
};
export const downloadTaskEvidence = (id, filename) =>
  API.get(`/tasks/${id}/evidence/${encodeURIComponent(filename)}`, { responseType: 'blob' });
export const deleteTask = (id) => API.delete(`/tasks/${id}`);
export const getTasksByIntern = (internId) => API.get(`/tasks/intern/${internId}`);
export const getTasksByMentor = (mentorId) => API.get(`/tasks/mentor/${mentorId}`);

// Progress
export const getAdminProgress = () => API.get('/progress/admin');
export const getMentorProgress = (mentorId) => API.get(`/progress/mentor/${mentorId}`);
export const getInternProgress = (internId) => API.get(`/progress/intern/${internId}`);

// Feedback
export const submitFeedback = (data) => API.post('/feedback', data);
export const getFeedback = () => API.get('/feedback');
export const getFeedbackByIntern = (internId) => API.get(`/feedback/intern/${internId}`);
export const getFeedbackByMentor = (mentorId) => API.get(`/feedback/mentor/${mentorId}`);
export const updateFeedback = (id, data) => API.put(`/feedback/${id}`, data);
export const deleteFeedback = (id) => API.delete(`/feedback/${id}`);

// Meetings
export const scheduleMeeting = (data) => API.post('/meetings', data);
export const getMeetings = () => API.get('/meetings');
export const getMeetingsByMentor = (mentorId) => API.get(`/meetings/mentor/${mentorId}`);
export const getMeetingsByIntern = (internId) => API.get(`/meetings/intern/${internId}`);
export const updateMeeting = (id, data) => API.put(`/meetings/${id}`, data);
export const deleteMeeting = (id) => API.delete(`/meetings/${id}`);

export default API;
