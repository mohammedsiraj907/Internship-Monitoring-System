const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['Admin', 'Mentor', 'Intern'], required: true },
    department: { type: String, default: '' },
    domain: { type: String, default: '' },
    skills: [{ type: String }],
    experience: { type: Number, default: 0 },
    education: { type: String, default: '' },
    project: { type: String, default: '' },
    goals: { type: String, default: '' },
    bio: { type: String, default: '' },
    status: { type: String, default: 'Active' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
