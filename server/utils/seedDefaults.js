const bcrypt = require('bcryptjs');
const User = require('../models/User');
const mongoose = require('mongoose');

async function seedDefaults() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('Admin seeding skipped; set ADMIN_EMAIL and ADMIN_PASSWORD to seed an administrator.');
    return;
  }
  if (password.length < 6) {
    throw new Error('ADMIN_PASSWORD must be at least 6 characters');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'Admin') throw new Error('ADMIN_EMAIL already belongs to a non-admin account');
    console.log('Configured administrator already exists');
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    name: process.env.ADMIN_NAME?.trim() || 'Administrator',
    email,
    password: hashedPassword,
    role: 'Admin'
  });
  console.log('Configured administrator seeded');
}

module.exports = seedDefaults;

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  connectDB()
    .then(seedDefaults)
    .then(() => mongoose.disconnect())
    .catch((error) => {
      console.error('Seed failed:', error.message);
      process.exitCode = 1;
    });
}
