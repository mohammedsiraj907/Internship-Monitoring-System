import * as api from './api';
import * as local from './dataService';

const isDemoMode = () => {
  const token = localStorage.getItem('token');
  return !token || token.startsWith('demo-token-');
};

export const fetchMentors = async () => {
  if (isDemoMode()) {
    return { data: { mentors: local.getMentors() } };
  }
  return api.getAllMentors();
};

export const fetchInterns = async () => {
  if (isDemoMode()) {
    return { data: { interns: local.getInterns() } };
  }
  return api.getAllInterns();
};

export const createMentor = async (data) => {
  if (isDemoMode()) {
    return { data: { mentor: local.saveMentor(data) } };
  }
  return api.addMentor(data);
};

export const createIntern = async (data) => {
  if (isDemoMode()) {
    return { data: { intern: local.saveIntern(data) } };
  }
  return api.addIntern(data);
};

export const fetchAssignments = async () => {
  if (isDemoMode()) {
    return { data: { assignments: local.getAssignments() } };
  }
  return api.getAssignments();
};

export const createAssignment = async (data) => {
  if (isDemoMode()) {
    const mentor = local.getMentors().find((item) => String(item.id) === String(data.mentorId));
    const intern = local.getInterns().find((item) => String(item.id) === String(data.internId));
    if (!mentor || !intern) throw new Error('Select a valid mentor and intern');
    const assignment = local.saveAssignment({
      mentor: mentor.name,
      intern: intern.name,
      project: data.projectName
    });
    if (!assignment) throw new Error('Unable to create assignment');
    return { data: { assignment } };
  }
  return api.assignMentor(data);
};

export const fetchMentorInterns = async () => {
  if (isDemoMode()) {
    const assignments = local.getAssignments();
    const user = local.getLoggedInUser();
    const mentorId = user?.id || user?._id;
    const myAssignments = assignments.filter(a => String(a.mentorId) === String(mentorId));
    const interns = local.getInterns().filter(i => myAssignments.some(a => String(a.internId) === String(i.id)));
    return { data: { interns: interns.map(i => ({ intern: i, projectName: 'Project', progress: 0 })) } };
  }
  return api.getMentorInterns();
};

export const fetchInternMentor = async () => {
  if (isDemoMode()) {
    const assignments = local.getAssignments();
    const user = local.getLoggedInUser();
    const internId = user?.id || user?._id;
    const assignment = assignments.find(a => String(a.internId) === String(internId));
    if (!assignment) return { data: null };
    const mentors = local.getMentors();
    const mentor = mentors.find(m => String(m.id) === String(assignment.mentorId));
    return { data: { mentor, assignment } };
  }
  return api.getInternMentor();
};
