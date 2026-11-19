const express = require('express');
const ctrl = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/authMiddleware');
const uploadEvidence = require('../middleware/taskUpload');
const router = express.Router();

router.use(protect);
router.post('/', authorize('Admin', 'Mentor'), ctrl.createTask);
router.post('/:id/evidence', authorize('Intern'), uploadEvidence, ctrl.uploadEvidence);
router.get('/:id/evidence/:filename', ctrl.downloadEvidence);
router.get('/', ctrl.getTasks);
router.get('/intern/:internId', authorize('Admin', 'Mentor', 'Intern'), ctrl.getInternTasks);
router.get('/mentor/:mentorId', authorize('Admin', 'Mentor'), ctrl.getMentorTasks);
router.get('/:id', ctrl.getTask);
router.put('/:id', authorize('Admin', 'Mentor', 'Intern'), ctrl.updateTask);
router.delete('/:id', authorize('Admin', 'Mentor'), ctrl.deleteTask);

module.exports = router;
