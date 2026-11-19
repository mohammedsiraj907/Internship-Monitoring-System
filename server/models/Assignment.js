const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    internId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['Pending', 'Active', 'Completed', 'Rejected'], default: 'Active' },
    projectName: { type: String, default: 'Intern Mentorship Platform' }
  },
  { timestamps: true }
);

assignmentSchema.index({ mentorId: 1, internId: 1 }, { unique: true });
module.exports = mongoose.model('Assignment', assignmentSchema);
