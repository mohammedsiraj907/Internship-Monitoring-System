const express = require('express');
const ctrl = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect);

router.get('/admin', ctrl.getAdminProgress);
router.get('/mentor/:mentorId', ctrl.getMentorProgress);
router.get('/intern/:internId', ctrl.getInternProgress);

module.exports = router;
