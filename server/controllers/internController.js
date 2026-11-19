const Assignment = require('../models/Assignment');
const Task = require('../models/Task');
const Feedback = require('../models/Feedback');
const Meeting = require('../models/Meeting');

exports.getTasks = async (req, res) => {
  const tasks = await Task.find({ internId: req.user._id }).populate('mentorId', 'name email').sort({ dueDate: 1 });
  res.json({ tasks, count: tasks.length });
};

exports.getMentor = async (req, res) => {
  const assignment = await Assignment.findOne({ internId: req.user._id, status: 'Active' }).populate('mentorId', 'name email domain department skills');
  if (!assignment) return res.status(404).json({ message: 'No mentor assigned yet' });
  res.json({ mentor: assignment.mentorId, assignment });
};

exports.getStats = async (req, res) => {
  const totalTasks = await Task.countDocuments({ internId: req.user._id });
  const completedTasks = await Task.countDocuments({ internId: req.user._id, status: 'Completed' });
  const pendingTasks = Math.max(totalTasks - completedTasks, 0);
  const feedbackReceived = await Feedback.countDocuments({ internId: req.user._id });
  const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  res.json({ totalTasks, completedTasks, pendingTasks, feedbackReceived, progress });
};

exports.getAnnouncements = async (req, res) => {
  const meetings = await Meeting.find({ internId: req.user._id, status: 'Scheduled' }).limit(3).sort({ meetingDate: 1 });
  const announcements = [
    'Update your task progress before end of day.',
    'Check feedback from your mentor regularly.',
    ...meetings.map(m => `Meeting scheduled: ${m.agenda}`)
  ];
  res.json({ announcements });
};
