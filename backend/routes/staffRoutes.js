const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken, authorizeRoles('staff', 'admin'));

router.get('/students', staffController.getAssignedStudents);
router.post('/grades', staffController.addGrade);
router.post('/attendance', staffController.markAttendance);

module.exports = router;
