const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Task = require('../models/Task');
const Meeting = require('../models/Meeting');

async function ensureUser(data) {
  let user = await User.findOne({ email: data.email });
  if (user) return user;
  const password = await bcrypt.hash(data.password || '123456', 10);
  return User.create({ ...data, password });
}

async function seedDefaults() {
  try {
    // Ensure default admin users are seeded unconditionally
    const admin = await ensureUser({ name: 'Admin User', email: 'admin@gmail.com', password: '123456', role: 'Admin' });
    const admin2 = await ensureUser({ name: 'Vishnu Mohan Admin', email: 'vishnumohanthennarasu2005@gmail.com', password: 'password123', role: 'Admin' });

    console.log('Default Admin users seeded');
  } catch (error) {
    console.error('Seed failed:', error.message);
  }
}

module.exports = seedDefaults;
