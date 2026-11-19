const mongoose = require('mongoose');

const mongoURI = 'mongodb://127.0.0.1:27017/mentortrack';

async function clearData() {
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
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
}

clearData();
