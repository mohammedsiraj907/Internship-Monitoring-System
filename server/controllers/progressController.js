const Task = require('../models/Task');
const Assignment = require('../models/Assignment');
const { sameId, isValidId } = require('../utils/accessControl');

// GET /api/progress/admin
exports.getAdminProgress = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: 'Completed' });
    const pendingTasks = Math.max(totalTasks - completedTasks, 0);
    const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      progress
    });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating admin progress', error: error.message });
  }
};

// GET /api/progress/mentor/:mentorId
exports.getMentorProgress = async (req, res) => {
  try {
    const { mentorId } = req.params;
    if (!isValidId(mentorId)) return res.status(400).json({ message: 'Invalid mentor ID' });
    if (req.user.role === 'Mentor' && !sameId(mentorId, req.user._id)) {
      return res.status(403).json({ message: 'You can view only your progress' });
    }
    const totalTasks = await Task.countDocuments({ mentorId });
    const completedTasks = await Task.countDocuments({ mentorId, status: 'Completed' });
    const pendingTasks = Math.max(totalTasks - completedTasks, 0);
    const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Intern-wise progress percentage
    const assignments = await Assignment.find({ mentorId, status: 'Active' }).populate('internId', 'name email');
    const internProgress = await Promise.all(
      assignments.map(async (a) => {
        if (!a.internId) return null;
        const internId = a.internId._id;
        const internName = a.internId.name;
        const total = await Task.countDocuments({ mentorId, internId });
        const completed = await Task.countDocuments({ mentorId, internId, status: 'Completed' });
        const pct = total ? Math.round((completed / total) * 100) : 0;
        return {
          internId,
          internName,
          totalTasks: total,
          completedTasks: completed,
          progress: pct
        };
      })
    );

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      progress,
      internProgress: internProgress.filter(Boolean)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating mentor progress', error: error.message });
  }
};

// GET /api/progress/intern/:internId
exports.getInternProgress = async (req, res) => {
  try {
    const { internId } = req.params;
    if (!isValidId(internId)) return res.status(400).json({ message: 'Invalid intern ID' });
    if (req.user.role === 'Intern' && !sameId(internId, req.user._id)) {
      return res.status(403).json({ message: 'You can view only your progress' });
    }
    const totalTasks = await Task.countDocuments({ internId });
    const completedTasks = await Task.countDocuments({ internId, status: 'Completed' });
    const pendingTasks = Math.max(totalTasks - completedTasks, 0);
    const progress = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Upcoming deadlines: non-completed tasks sorted by due date
    const upcomingDeadlines = await Task.find({ internId, status: { $ne: 'Completed' } })
      .sort({ dueDate: 1 })
      .limit(5);

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      progress,
      upcomingDeadlines
    });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating intern progress', error: error.message });
  }
};
