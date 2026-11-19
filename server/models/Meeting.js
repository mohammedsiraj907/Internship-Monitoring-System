const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema(
  {
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    internId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    meetingDate: { type: Date, required: true },
    meetingTime: { type: String, default: '' },
    agenda: { type: String, required: true },
    status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled' },
    meetingLink: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Meeting', meetingSchema);
