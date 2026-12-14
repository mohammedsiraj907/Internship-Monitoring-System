const mongoose = require('mongoose');
const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '.env') });

async function clearData() {
  const mongoURI = process.env.MONGO_URI;
  if (!mongoURI) {
    console.error('MONGO_URI is not set. Add it to server/.env before running this cleanup script.');
    process.exitCode = 1;
    return;
  }

  try {
    console.log('Connecting to database...');
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB.');

    // Delete Users with role 'Mentor' or 'Intern'
    const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
    const deletedUsers = await User.deleteMany({ role: { $in: ['Mentor', 'Intern'] } });
    console.log(`Deleted ${deletedUsers.deletedCount} mentors and interns.`);

    // Delete Assignments
    const Assignment = mongoose.model('Assignment', new mongoose.Schema({}, { strict: false }));
    const deletedAssignments = await Assignment.deleteMany({});
    console.log(`Deleted ${deletedAssignments.deletedCount} assignments.`);

    // Delete Tasks
    const Task = mongoose.model('Task', new mongoose.Schema({}, { strict: false }));
    const deletedTasks = await Task.deleteMany({});
    console.log(`Deleted ${deletedTasks.deletedCount} tasks.`);

    // Delete Feedback
    const Feedback = mongoose.model('Feedback', new mongoose.Schema({}, { strict: false }));
    const deletedFeedback = await Feedback.deleteMany({});
    console.log(`Deleted ${deletedFeedback.deletedCount} feedback entries.`);

    // Delete Meetings
    const Meeting = mongoose.model('Meeting', new mongoose.Schema({}, { strict: false }));
    const deletedMeetings = await Meeting.deleteMany({});
    console.log(`Deleted ${deletedMeetings.deletedCount} meetings.`);

    console.log('Data cleanup completed successfully!');
  } catch (err) {
    console.error('Error cleaning database:', err);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState) {
      await mongoose.disconnect();
      console.log('Disconnected from MongoDB.');
    }
  }
}

clearData();
