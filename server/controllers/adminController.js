const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Task = require('../models/Task');
const Feedback = require('../models/Feedback');

const createUser = async ({ name, email, role, ...extra }) => {
  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return exists;
  
  // Generate secure temporary password
  const tempPassword = `Temp@${crypto.randomBytes(6).toString('hex')}`;
  const hashed = await bcrypt.hash(tempPassword, 10);
  return User.create({ name, email, password: hashed, role, ...extra });
};

exports.getMentors = async (req, res) => {
  const mentors = await User.find({ role: 'Mentor' }).select('-password');
  res.json({ mentors, count: mentors.length });
};

exports.getInterns = async (req, res) => {
  const interns = await User.find({ role: 'Intern' }).select('-password');
  res.json({ interns, count: interns.length });
};

exports.addMentor = async (req, res) => {
  try {
    const mentor = await createUser({ ...req.body, role: 'Mentor' });
    res.status(201).json({ message: 'Mentor added successfully', mentor });
  } catch (error) {
    res.status(500).json({ message: 'Unable to add mentor', error: error.message });
  }
};

exports.addIntern = async (req, res) => {
  try {
    const intern = await createUser({ ...req.body, role: 'Intern' });
    res.status(201).json({ message: 'Intern added successfully', intern });
  } catch (error) {
    res.status(500).json({ message: 'Unable to add intern', error: error.message });
  }
};

exports.assignMentor = async (req, res) => {
  try {
    const { mentorId, internId, projectName } = req.body;
    const mentor = await User.findById(mentorId);
    const intern = await User.findById(internId);
    if (!mentor || mentor.role !== 'Mentor') return res.status(400).json({ message: 'Invalid mentor' });
    if (!intern || intern.role !== 'Intern') return res.status(400).json({ message: 'Invalid intern' });

    const assignment = await Assignment.findOneAndUpdate(
      { mentorId, internId },
      { mentorId, internId, projectName: projectName || intern.project || 'Intern Mentorship Platform', assignedBy: req.user._id, status: 'Active' },
      { new: true, upsert: true, runValidators: true }
    ).populate('mentorId', 'name email domain').populate('internId', 'name email project');

    res.status(201).json({ message: 'Mentor assigned successfully', assignment });
  } catch (error) {
    res.status(500).json({ message: 'Assignment failed', error: error.message });
  }
};

exports.getAssignments = async (req, res) => {
  const assignments = await Assignment.find()
    .populate('mentorId', 'name email domain')
    .populate('internId', 'name email project')
    .sort({ createdAt: -1 });
  res.json({ assignments, count: assignments.length });
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, mentorId, internId, priority, dueDate } = req.body;
    const task = await Task.create({ title, description, mentorId, internId, priority, dueDate });
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    res.status(500).json({ message: 'Task creation failed', error: error.message });
  }
};

exports.getStats = async (req, res) => {
  const [totalMentors, totalInterns, activeAssignments, totalTasks, completedTasks, feedbackCount] = await Promise.all([
    User.countDocuments({ role: 'Mentor' }),
    User.countDocuments({ role: 'Intern' }),
    Assignment.countDocuments({ status: 'Active' }),
    Task.countDocuments(),
    Task.countDocuments({ status: 'Completed' }),
    Feedback.countDocuments()
  ]);
  const pendingTasks = Math.max(totalTasks - completedTasks, 0);
  const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  res.json({ totalMentors, totalInterns, activeAssignments, totalTasks, completedTasks, pendingTasks, feedbackCount, progress });
};
