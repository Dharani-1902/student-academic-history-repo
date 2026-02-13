const express = require('express');
const router = express.Router();
const academicController = require('../controllers/academicController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(verifyToken);

// Departments
router.post('/departments', authorizeRoles('admin'), academicController.createDepartment);
router.get('/departments', academicController.getAllDepartments);

// Semesters
router.post('/semesters', authorizeRoles('admin'), academicController.createSemester);
router.get('/semesters', academicController.getAllSemesters);

// Subjects
router.post('/subjects', authorizeRoles('admin'), academicController.createSubject);
router.get('/subjects', academicController.getAllSubjects);

module.exports = router;
