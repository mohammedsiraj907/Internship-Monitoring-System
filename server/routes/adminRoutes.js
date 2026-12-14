const express = require('express');
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect, authorize('Admin'));
router.get('/mentors', asyncHandler(ctrl.getMentors));
router.get('/interns', asyncHandler(ctrl.getInterns));
router.get('/assignments', asyncHandler(ctrl.getAssignments));
router.post('/assign-mentor', asyncHandler(ctrl.assignMentor));
router.post('/add-mentor', asyncHandler(ctrl.addMentor));
router.post('/add-intern', asyncHandler(ctrl.addIntern));
router.post('/create-task', asyncHandler(ctrl.createTask));
router.get('/stats', asyncHandler(ctrl.getStats));

module.exports = router;
