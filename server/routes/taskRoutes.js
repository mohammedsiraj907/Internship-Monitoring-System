const express = require('express');
const ctrl = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/authMiddleware');
const uploadEvidence = require('../middleware/taskUpload');
const asyncHandler = require('../middleware/asyncHandler');
const router = express.Router();

router.use(protect);
router.post('/', authorize('Admin', 'Mentor'), asyncHandler(ctrl.createTask));
router.post('/:id/evidence', authorize('Intern'), uploadEvidence, asyncHandler(ctrl.uploadEvidence));
router.get('/:id/evidence/:filename', asyncHandler(ctrl.downloadEvidence));
router.get('/', asyncHandler(ctrl.getTasks));
router.get('/intern/:internId', authorize('Admin', 'Mentor', 'Intern'), asyncHandler(ctrl.getInternTasks));
router.get('/mentor/:mentorId', authorize('Admin', 'Mentor'), asyncHandler(ctrl.getMentorTasks));
router.get('/:id', asyncHandler(ctrl.getTask));
router.put('/:id', authorize('Admin', 'Mentor', 'Intern'), asyncHandler(ctrl.updateTask));
router.delete('/:id', authorize('Admin', 'Mentor'), asyncHandler(ctrl.deleteTask));

module.exports = router;
