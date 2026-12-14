const Meeting = require('../models/Meeting');
const { hasActiveAssignment, sameId, isValidId } = require('../utils/accessControl');

exports.createMeeting = async (req, res) => {
  try {
    const mentorId = req.user.role === 'Mentor' ? req.user._id : req.body.mentorId;
    const { internId, meetingDate, meetingTime, agenda, status, meetingLink } = req.body;
    if (!isValidId(mentorId) || !isValidId(internId)) {
      return res.status(400).json({ message: 'A valid mentor and intern are required' });
    }
    if (!await hasActiveAssignment(mentorId, internId)) {
      return res.status(403).json({ message: 'Meetings can only be scheduled for an active mentor-intern assignment' });
    }
    const meeting = await Meeting.create({ mentorId, internId, meetingDate, meetingTime, agenda, status, meetingLink });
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
  const { mentorId } = req.params;
  if (!isValidId(mentorId)) return res.status(400).json({ message: 'Invalid mentor ID' });
  if (req.user.role === 'Mentor' && !sameId(mentorId, req.user._id)) {
    return res.status(403).json({ message: 'You can view only your meetings' });
  }
  try {
    const meetings = await Meeting.find({ mentorId })
      .populate('internId', 'name email')
      .sort({ meetingDate: 1 });
    res.json({ meetings, count: meetings.length });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch mentor meetings', error: error.message });
  }
};

exports.getInternMeetings = async (req, res) => {
  const { internId } = req.params;
  if (!isValidId(internId)) return res.status(400).json({ message: 'Invalid intern ID' });
  if (req.user.role === 'Intern' && !sameId(internId, req.user._id)) {
    return res.status(403).json({ message: 'You can view only your meetings' });
  }
  if (req.user.role === 'Mentor' && !await hasActiveAssignment(req.user._id, internId)) {
    return res.status(403).json({ message: 'You can view meetings only for your assigned interns' });
  }
  try {
    const filter = { internId };
    if (req.user.role === 'Mentor') filter.mentorId = req.user._id;
    const meetings = await Meeting.find(filter)
      .populate('mentorId', 'name email')
      .sort({ meetingDate: 1 });
    res.json({ meetings, count: meetings.length });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch intern meetings', error: error.message });
  }
};

exports.updateMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    if (req.user.role !== 'Admin' && !sameId(meeting.mentorId, req.user._id)) {
      return res.status(403).json({ message: 'You can update only your meetings' });
    }
    for (const field of ['meetingDate', 'meetingTime', 'agenda', 'status', 'meetingLink']) {
      if (req.body[field] !== undefined) meeting[field] = req.body[field];
    }
    await meeting.save();
    res.json({ message: 'Meeting updated successfully', meeting });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update meeting', error: error.message });
  }
};

exports.deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });
    if (req.user.role !== 'Admin' && !sameId(meeting.mentorId, req.user._id)) {
      return res.status(403).json({ message: 'You can delete only your meetings' });
    }
    await meeting.deleteOne();
    res.json({ message: 'Meeting deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete meeting', error: error.message });
  }
};
