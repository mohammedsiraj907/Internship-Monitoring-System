const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedDefaults = require('./utils/seedDefaults');

dotenv.config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace_')) {
  console.error('JWT_SECRET must be set to a random value of at least 32 characters.');
  process.exit(1);
}

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Intern Mentorship & Tracking Platform API running' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/mentor', require('./routes/mentorRoutes'));
app.use('/api/intern', require('./routes/internRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/progress', require('./routes/progressRoutes'));
app.use('/api/meetings', require('./routes/meetingRoutes'));

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error('Request failed:', error);
  if (error.name === 'CastError' || error.name === 'ValidationError') {
    return res.status(400).json({ message: error.message });
  }
  res.status(error.statusCode || 500).json({
    message: error.statusCode ? error.message : 'An unexpected server error occurred'
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await seedDefaults();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('Server initialization failed:', error.message);
  process.exit(1);
});
