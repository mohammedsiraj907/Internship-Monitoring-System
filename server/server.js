const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedDefaults = require('./utils/seedDefaults');

dotenv.config();
connectDB().then(seedDefaults);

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

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
