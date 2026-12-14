const express = require('express');
const ctrl = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect);
router.post('/', authorize('Admin', 'Mentor'), asyncHandler(ctrl.createFeedback));
router.get('/', asyncHandler(ctrl.getFeedback));
router.get('/intern/:internId', authorize('Admin', 'Mentor', 'Intern'), asyncHandler(ctrl.getInternFeedback));
router.get('/mentor/:mentorId', authorize('Admin', 'Mentor'), asyncHandler(ctrl.getMentorFeedback));
router.put('/:id', authorize('Admin', 'Mentor'), asyncHandler(ctrl.updateFeedback));
router.delete('/:id', authorize('Admin', 'Mentor'), asyncHandler(ctrl.deleteFeedback));

module.exports = router;
