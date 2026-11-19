import * as api from './api';
import * as local from './dataService';

const isDemoMode = () => {
  const token = localStorage.getItem('token');
  return !token || token.startsWith('demo-token-');
};

export const fetchMeetings = async () => {
  if (isDemoMode()) {
    const meetings = local.getMeetings();
    const mentors = local.getMentors();
    const interns = local.getInterns();
    
    const populated = meetings.map(m => {
      const mentor = mentors.find(men => men.id === m.mentorId);
      const intern = interns.find(i => i.id === m.internId);
      return {
        ...m,
        mentorId: mentor ? { _id: mentor.id, name: mentor.name, email: mentor.email } : { name: 'Unknown Mentor' },
        internId: intern ? { _id: intern.id, name: intern.name, email: intern.email } : { name: 'Unknown Intern' }
      };
    });
    return { data: { meetings: populated } };
  }
  return api.getMeetings();
};

export const fetchMeetingsByIntern = async (internId) => {
  if (isDemoMode()) {
    const meetings = local.getMeetings().filter(m => m.internId === internId);
    const mentors = local.getMentors();
    
    const populated = meetings.map(m => {
      const mentor = mentors.find(men => men.id === m.mentorId);
      return {
        ...m,
        mentorId: mentor ? { _id: mentor.id, name: mentor.name, email: mentor.email } : { name: 'Unknown Mentor' }
      };
    });
    return { data: { meetings: populated } };
  }
  return api.getMeetingsByIntern(internId);
};

export const fetchMeetingsByMentor = async (mentorId) => {
  if (isDemoMode()) {
    const meetings = local.getMeetings().filter(m => m.mentorId === mentorId);
    const interns = local.getInterns();
    
    const populated = meetings.map(m => {
      const intern = interns.find(i => i.id === m.internId);
      return {
        ...m,
        internId: intern ? { _id: intern.id, name: intern.name, email: intern.email } : { name: 'Unknown Intern' }
      };
    });
    return { data: { meetings: populated } };
  }
  return api.getMeetingsByMentor(mentorId);
};

export const createNewMeeting = async (meetingData) => {
  if (isDemoMode()) {
    return { data: { meeting: local.saveMeeting(meetingData) } };
  }
  return api.scheduleMeeting(meetingData);
};

export const updateExistingMeeting = async (id, updatedFields) => {
  if (isDemoMode()) {
    return { data: { meeting: local.updateMeeting(id, updatedFields) } };
  }
  return api.updateMeeting(id, updatedFields);
};

export const removeMeeting = async (id) => {
  if (isDemoMode()) {
    local.deleteMeeting(id);
    return { data: { message: 'Meeting deleted successfully' } };
  }
  return api.deleteMeeting(id);
};
