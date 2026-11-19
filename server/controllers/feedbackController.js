const Feedback = require('../models/Feedback');

exports.createFeedback = async (req, res) => {
  try {
    const mentorId = req.user.role === 'Mentor' ? req.user._id : req.body.mentorId;
    const feedback = await Feedback.create({ ...req.body, mentorId });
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
  const feedback = await Feedback.find({ internId: req.params.internId }).populate('mentorId', 'name email').sort({ createdAt: -1 });
  res.json({ feedback, count: feedback.length });
};

exports.getMentorFeedback = async (req, res) => {
  const feedback = await Feedback.find({ mentorId: req.params.mentorId }).populate('internId', 'name email').sort({ createdAt: -1 });
  res.json({ feedback, count: feedback.length });
};

exports.updateFeedback = async (req, res) => {
  const feedback = await Feedback.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
  res.json({ message: 'Feedback updated successfully', feedback });
};

exports.deleteFeedback = async (req, res) => {
  const feedback = await Feedback.findById(req.params.id);
  if (!feedback) return res.status(404).json({ message: 'Feedback not found' });
  await feedback.deleteOne();
  res.json({ message: 'Feedback deleted successfully' });
};
