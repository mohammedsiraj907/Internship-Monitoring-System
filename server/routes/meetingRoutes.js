const express = require('express');
const ctrl = require('../controllers/meetingController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.post('/', authorize('Admin', 'Mentor'), ctrl.createMeeting);
router.get('/', ctrl.getMeetings);
router.get('/mentor/:mentorId', ctrl.getMentorMeetings);
router.get('/intern/:internId', ctrl.getInternMeetings);
router.put('/:id', authorize('Admin', 'Mentor'), ctrl.updateMeeting);
router.delete('/:id', authorize('Admin', 'Mentor'), ctrl.deleteMeeting);

module.exports = router;
