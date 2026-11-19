const express = require('express');
const ctrl = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');
const router = express.Router();

router.use(protect, authorize('Admin'));
router.get('/mentors', ctrl.getMentors);
router.get('/interns', ctrl.getInterns);
router.get('/assignments', ctrl.getAssignments);
router.post('/assign-mentor', ctrl.assignMentor);
router.post('/add-mentor', ctrl.addMentor);
router.post('/add-intern', ctrl.addIntern);
router.post('/create-task', ctrl.createTask);
router.get('/stats', ctrl.getStats);

module.exports = router;
