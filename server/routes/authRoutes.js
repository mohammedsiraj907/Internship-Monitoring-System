const express = require('express');
const { login, register, me, updatePassword } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.put('/password', protect, updatePassword);
router.get('/me', protect, me);

module.exports = router;
