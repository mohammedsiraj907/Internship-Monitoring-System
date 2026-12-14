const Assignment = require('../models/Assignment');
const Task = require('../models/Task');
const Feedback = require('../models/Feedback');
const Meeting = require('../models/Meeting');

exports.getInterns = async (req, res) => {
  const assignments = await Assignment.find({ mentorId: req.user._id, status: 'Active' }).populate('internId', 'name email project education');
  const interns = await Promise.all(assignments.map(async (a) => {
    if (!a.internId) return null;
    const total = await Task.countDocuments({ mentorId: req.user._id, internId: a.internId._id });
    const completed = await Task.countDocuments({ mentorId: req.user._id, internId: a.internId._id, status: 'Completed' });
    return { assignmentId: a._id, projectName: a.projectName, progress: total ? Math.round((completed / total) * 100) : 0, status: a.status, intern: a.internId };
  }));
  const activeInterns = interns.filter(Boolean);
  res.json({ interns: activeInterns, count: activeInterns.length });
};

exports.getTasks = async (req, res) => {
  const tasks = await Task.find({ mentorId: req.user._id }).populate('internId', 'name email').sort({ createdAt: -1 });
  res.json({ tasks, count: tasks.length });
};

exports.getStats = async (req, res) => {
  const [myInterns, activeTasks, completedTasks, feedbackGiven] = await Promise.all([
    Assignment.countDocuments({ mentorId: req.user._id, status: 'Active' }),
    Task.countDocuments({ mentorId: req.user._id, status: { $ne: 'Completed' } }),
    Task.countDocuments({ mentorId: req.user._id, status: 'Completed' }),
    Feedback.countDocuments({ mentorId: req.user._id })
  ]);
  res.json({ myInterns, activeTasks, completedTasks, feedbackGiven });
};

exports.getMeetings = async (req, res) => {
  const meetings = await Meeting.find({ mentorId: req.user._id }).populate('internId', 'name email').sort({ meetingDate: 1 });
  res.json({ meetings, count: meetings.length });
};
