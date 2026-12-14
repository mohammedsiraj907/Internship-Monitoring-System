const mongoose = require('mongoose');
const Assignment = require('../models/Assignment');

const isValidId = (id) => mongoose.isValidObjectId(id);
const hasActiveAssignment = (mentorId, internId) =>
  Assignment.exists({ mentorId, internId, status: 'Active' });

const sameId = (value, id) => String(value?._id || value) === String(id);

module.exports = { isValidId, hasActiveAssignment, sameId };
