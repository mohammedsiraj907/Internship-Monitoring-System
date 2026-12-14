const express = require('express');
const ctrl = require('../controllers/mentorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect, authorize('Mentor'));
router.get('/interns', asyncHandler(ctrl.getInterns));
router.get('/tasks', asyncHandler(ctrl.getTasks));
router.get('/stats', asyncHandler(ctrl.getStats));
router.get('/meetings', asyncHandler(ctrl.getMeetings));

module.exports = router;
