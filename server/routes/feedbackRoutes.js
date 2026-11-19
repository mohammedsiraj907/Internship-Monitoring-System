const express = require('express');
const ctrl = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);
router.post('/', authorize('Admin', 'Mentor'), ctrl.createFeedback);
router.get('/', ctrl.getFeedback);
router.get('/intern/:internId', ctrl.getInternFeedback);
router.get('/mentor/:mentorId', ctrl.getMentorFeedback);
router.put('/:id', authorize('Admin', 'Mentor'), ctrl.updateFeedback);
router.delete('/:id', authorize('Admin', 'Mentor'), ctrl.deleteFeedback);

module.exports = router;
