const express = require('express');
const ctrl = require('../controllers/progressController');
const { protect, authorize } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect);

router.get('/admin', authorize('Admin'), asyncHandler(ctrl.getAdminProgress));
router.get('/mentor/:mentorId', authorize('Admin', 'Mentor'), asyncHandler(ctrl.getMentorProgress));
router.get('/intern/:internId', authorize('Admin', 'Intern'), asyncHandler(ctrl.getInternProgress));

module.exports = router;
