import * as api from './api';
import * as local from './dataService';

const isDemoMode = () => {
  const token = localStorage.getItem('token');
  return !token || token.startsWith('demo-token-');
};

export const fetchFeedback = async () => {
  if (isDemoMode()) {
    // For local storage, mock the population
    const feedbacks = local.getFeedback();
    const mentors = local.getMentors();
    const interns = local.getInterns();
    
    const populated = feedbacks.map(f => {
      const mentor = mentors.find(m => m.id === f.mentorId);
      const intern = interns.find(i => i.id === f.internId);
      return {
        ...f,
        mentorId: mentor ? { _id: mentor.id, name: mentor.name, email: mentor.email } : { name: 'Unknown Mentor' },
        internId: intern ? { _id: intern.id, name: intern.name, email: intern.email } : { name: 'Unknown Intern' }
      };
    });
    return { data: { feedback: populated } };
  }
  return api.getFeedback();
};

export const fetchFeedbackByIntern = async (internId) => {
  if (isDemoMode()) {
    const feedbacks = local.getFeedback().filter(f => f.internId === internId);
    const mentors = local.getMentors();
    
    const populated = feedbacks.map(f => {
      const mentor = mentors.find(m => m.id === f.mentorId);
      return {
        ...f,
        mentorId: mentor ? { _id: mentor.id, name: mentor.name, email: mentor.email } : { name: 'Unknown Mentor' }
      };
    });
    return { data: { feedback: populated } };
  }
  return api.getFeedbackByIntern(internId);
};

export const fetchFeedbackByMentor = async (mentorId) => {
  if (isDemoMode()) {
    const feedbacks = local.getFeedback().filter(f => f.mentorId === mentorId);
    const interns = local.getInterns();
    
    const populated = feedbacks.map(f => {
      const intern = interns.find(i => i.id === f.internId);
      return {
        ...f,
        internId: intern ? { _id: intern.id, name: intern.name, email: intern.email } : { name: 'Unknown Intern' }
      };
    });
    return { data: { feedback: populated } };
  }
  return api.getFeedbackByMentor(mentorId);
};

export const createNewFeedback = async (feedbackData) => {
  if (isDemoMode()) {
    return { data: { feedback: local.saveFeedback(feedbackData) } };
  }
  return api.submitFeedback(feedbackData);
};

export const updateExistingFeedback = async (id, updatedFields) => {
  if (isDemoMode()) {
    return { data: { feedback: local.updateFeedback(id, updatedFields) } };
  }
  return api.updateFeedback(id, updatedFields);
};

export const removeFeedback = async (id) => {
  if (isDemoMode()) {
    local.deleteFeedback(id);
    return { data: { message: 'Feedback deleted successfully' } };
  }
  return api.deleteFeedback(id);
};
