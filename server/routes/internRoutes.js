const express = require('express');
const ctrl = require('../controllers/internController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect, authorize('Intern'));
router.get('/tasks', ctrl.getTasks);
router.get('/mentor', ctrl.getMentor);
router.get('/stats', ctrl.getStats);
router.get('/announcements', ctrl.getAnnouncements);

module.exports = router;
