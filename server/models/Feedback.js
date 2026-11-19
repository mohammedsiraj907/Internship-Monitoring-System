const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    internId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    week: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5, required: true },
    comments: { type: String, required: true },
    feedbackType: { type: String, enum: ['Weekly', 'Final'], default: 'Weekly' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Feedback', feedbackSchema);
