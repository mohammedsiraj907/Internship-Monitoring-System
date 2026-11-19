const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    internId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    dueDate: { type: Date },
    status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' },
    completionNotes: { type: String, default: '' },
    evidence: [{
      filename: { type: String, required: true },
      originalName: { type: String, required: true },
      mimeType: { type: String, required: true },
      size: { type: Number, required: true },
      uploadedAt: { type: Date, default: Date.now }
    }],
    marks: { type: Number, min: 0, max: 100, default: null },
    reviewComments: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
