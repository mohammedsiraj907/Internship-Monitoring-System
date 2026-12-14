const express = require('express');
const ctrl = require('../controllers/meetingController');
const { protect, authorize } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect);

router.post('/', authorize('Admin', 'Mentor'), asyncHandler(ctrl.createMeeting));
router.get('/', asyncHandler(ctrl.getMeetings));
router.get('/mentor/:mentorId', authorize('Admin', 'Mentor'), asyncHandler(ctrl.getMentorMeetings));
router.get('/intern/:internId', authorize('Admin', 'Mentor', 'Intern'), asyncHandler(ctrl.getInternMeetings));
router.put('/:id', authorize('Admin', 'Mentor'), asyncHandler(ctrl.updateMeeting));
router.delete('/:id', authorize('Admin', 'Mentor'), asyncHandler(ctrl.deleteMeeting));

module.exports = router;
