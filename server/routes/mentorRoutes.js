const express = require('express');
const ctrl = require('../controllers/mentorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect, authorize('Mentor'));
router.get('/interns', ctrl.getInterns);
router.get('/tasks', ctrl.getTasks);
router.get('/stats', ctrl.getStats);
router.get('/meetings', ctrl.getMeetings);

module.exports = router;
