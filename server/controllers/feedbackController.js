const Feedback = require('../models/Feedback');
const { hasActiveAssignment, sameId, isValidId } = require('../utils/accessControl');

exports.createFeedback = async (req, res) => {
  try {
    const mentorId = req.user.role === 'Mentor' ? req.user._id : req.body.mentorId;
    const { internId, week, rating, comments, feedbackType } = req.body;
    if (!isValidId(mentorId) || !isValidId(internId)) {
      return res.status(400).json({ message: 'A valid mentor and intern are required' });
    }
    if (!await hasActiveAssignment(mentorId, internId)) {
      return res.status(403).json({ message: 'Feedback can only be submitted for an active mentor-intern assignment' });
    }
    const feedback = await Feedback.create({ mentorId, internId, week, rating, comments, feedbackType });
    res.status(201).json({ message: 'Feedback submitted successfully', feedback });
  } catch (error) {
    res.status(500).json({ message: 'Unable to submit feedback', error: error.message });
  }
};

exports.getFeedback = async (req, res) => {
  const filter = {};
  if (req.user.role === 'Mentor') filter.mentorId = req.user._id;
  if (req.user.role === 'Intern') filter.internId = req.user._id;
  const feedback = await Feedback.find(filter).populate('mentorId', 'name email').populate('internId', 'name email').sort({ createdAt: -1 });
  res.json({ feedback, count: feedback.length });
};

exports.getInternFeedback = async (req, res) => {
  const { internId } = req.params;
  if (!isValidId(internId)) return res.status(400).json({ message: 'Invalid intern ID' });
  if (req.user.role === 'Intern' && !sameId(internId, req.user._id)) {
    return res.status(403).json({ message: 'You can view only your feedback' });
  }
  if (req.user.role === 'Mentor' && !await hasActiveAssignment(req.user._id, internId)) {
    return res.status(403).json({ message: 'You can view feedback only for your assigned interns' });
  }
  const filter = { internId };
  if (req.user.role === 'Mentor') filter.mentorId = req.user._id;
  const feedback = await Feedback.find(filter).populate('mentorId', 'name email').sort({ createdAt: -1 });
  res.json({ feedback, count: feedback.length });
};

exports.getMentorFeedback = async (req, res) => {
  const { mentorId } = req.params;
  if (!isValidId(mentorId)) return res.status(400).json({ message: 'Invalid mentor ID' });
  if (req.user.role === 'Mentor' && !sameId(mentorId, req.user._id)) {
    return res.status(403).json({ message: 'You can view only your feedback' });
  }
  const feedback = await Feedback.find({ mentorId }).populate('internId', 'name email').sort({ createdAt: -1 });
  res.json({ feedback, count: feedback.length });
};

exports.updateFeedback = async (req, res) => {
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
  if (req.user.role !== 'Admin' && !sameId(feedback.mentorId, req.user._id)) {
    return res.status(403).json({ message: 'You can update only your feedback' });
  }
  for (const field of ['week', 'rating', 'comments', 'feedbackType']) {
    if (req.body[field] !== undefined) feedback[field] = req.body[field];
  }
  await feedback.save();
  res.json({ message: 'Feedback updated successfully', feedback });
};

exports.deleteFeedback = async (req, res) => {
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
  if (req.user.role !== 'Admin' && !sameId(feedback.mentorId, req.user._id)) {
    return res.status(403).json({ message: 'You can delete only your feedback' });
  }
  await feedback.deleteOne();
  res.json({ message: 'Feedback deleted successfully' });
};
