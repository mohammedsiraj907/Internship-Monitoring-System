const express = require('express');
const ctrl = require('../controllers/internController');
const { protect, authorize } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect, authorize('Intern'));
router.get('/tasks', asyncHandler(ctrl.getTasks));
router.get('/mentor', asyncHandler(ctrl.getMentor));
router.get('/stats', asyncHandler(ctrl.getStats));
router.get('/announcements', asyncHandler(ctrl.getAnnouncements));

module.exports = router;
