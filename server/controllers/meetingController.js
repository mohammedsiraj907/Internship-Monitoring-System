const Meeting = require('../models/Meeting');

exports.createMeeting = async (req, res) => {
  try {
    const mentorId = req.user.role === 'Mentor' ? req.user._id : req.body.mentorId;
    const meeting = await Meeting.create({ ...req.body, mentorId });
    res.status(201).json({ message: 'Meeting scheduled successfully', meeting });
  } catch (error) {
    res.status(500).json({ message: 'Unable to schedule meeting', error: error.message });
  }
};

exports.getMeetings = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'Mentor') filter.mentorId = req.user._id;
    if (req.user.role === 'Intern') filter.internId = req.user._id;
    const meetings = await Meeting.find(filter)
      .populate('mentorId', 'name email')
      .populate('internId', 'name email')
      .sort({ meetingDate: 1 });
    res.json({ meetings, count: meetings.length });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch meetings', error: error.message });
  }
};

exports.getMentorMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({ mentorId: req.params.mentorId })
      .populate('internId', 'name email')
      .sort({ meetingDate: 1 });
    res.json({ meetings, count: meetings.length });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch mentor meetings', error: error.message });
  }
};

exports.getInternMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({ internId: req.params.internId })
      .populate('mentorId', 'name email')
      .sort({ meetingDate: 1 });
    res.json({ meetings, count: meetings.length });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch intern meetings', error: error.message });
  }
};

exports.updateMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    res.json({ message: 'Meeting updated successfully', meeting });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update meeting', error: error.message });
  }
};

exports.deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    await meeting.deleteOne();
    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete meeting', error: error.message });
  }
};
