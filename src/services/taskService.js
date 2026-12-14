import * as api from './api';
import * as local from './dataService';

const isDemoMode = () => {
  const token = localStorage.getItem('token');
  return !token || token.startsWith('demo-token-');
};

export const fetchTasks = async () => {
  if (isDemoMode()) {
    return { data: { tasks: local.getTasks() } };
  }
  return api.getTasks();
};

export const fetchTasksByIntern = async (internId) => {
  if (isDemoMode()) {
    const tasks = local.getTasks().filter(t => t.internId === internId);
    return { data: { tasks } };
  }
  return api.getTasksByIntern(internId);
};

export const fetchTasksByMentor = async (mentorId) => {
  if (isDemoMode()) {
    const tasks = local.getTasks().filter(t => t.mentorId === mentorId);
    return { data: { tasks } };
  }
  return api.getTasksByMentor(mentorId);
};

export const fetchTaskById = async (id) => {
  if (isDemoMode()) {
    return { data: { task: local.getTaskById(id) } };
  }
  return api.getTaskById(id);
};

export const createNewTask = async (taskData) => {
  if (isDemoMode()) {
    return { data: { task: local.saveTask(taskData) } };
  }
  return api.createGeneralTask(taskData);
};

export const updateExistingTask = async (id, updatedFields) => {
  if (isDemoMode()) {
    return { data: { task: local.updateTask(id, updatedFields) } };
  }
  return api.updateTask(id, updatedFields);
};

export const uploadTaskEvidence = (id, files) => api.uploadTaskEvidence(id, files);

export const downloadTaskEvidence = (id, filename) => api.downloadTaskEvidence(id, filename);

export const getEvidenceDownloadErrorMessage = async (error, fallback) => {
  const data = error.response?.data;
  if (data instanceof Blob) {
    try {
      const payload = JSON.parse(await data.text());
      return payload.message || fallback;
    } catch {
      return fallback;
    }
  }
  return data?.message || fallback;
};

export const removeTask = async (id) => {
  if (isDemoMode()) {
    local.deleteTask(id);
    return { data: { message: 'Task deleted successfully' } };
  }
  return api.deleteTask(id);
};
