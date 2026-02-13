const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Middleware to ensure only admins can access these routes
router.use(verifyToken, authorizeRoles('admin'));

// Staff Management
router.post('/staff', adminController.createStaff);
router.get('/staff', adminController.getAllStaff);

// Student Management
router.post('/students', adminController.createStudent);
router.get('/students', adminController.getAllStudents);

// Assignments
router.post('/assign-student', adminController.assignStudentToStaff);

module.exports = router;
