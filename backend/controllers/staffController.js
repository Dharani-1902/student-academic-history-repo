const db = require('../config/db');

exports.getAssignedStudents = async (req, res) => {
    const staffId = req.user.id; // Correct? No, req.user.id is user_id. Need staff_id.

    try {
        // First get staff_id from user_id
        const [staff] = await db.promise().query('SELECT id FROM staff WHERE user_id = ?', [req.user.id]);

        if (staff.length === 0 && req.user.role !== 'admin') {
            return res.status(404).json({ message: 'Staff profile not found' });
        }

        // If admin, maybe return all students? Or specific logic. For now assuming staff role.
        if (req.user.role === 'admin') {
            // Admin logic if needed, or just return empty for now
            return res.json([]);
        }

        const currentStaffId = staff[0].id;

        const [students] = await db.promise().query(`
            SELECT s.id, s.full_name, s.enrollment_number, d.name as department
            FROM students s
            JOIN staff_student_assignments ssa ON s.id = ssa.student_id
            LEFT JOIN departments d ON s.department_id = d.id
            WHERE ssa.staff_id = ?
        `, [currentStaffId]);

        res.json(students);

    } catch (error) {
        console.error('Get Assigned Students Error:', error);
        res.status(500).json({ message: 'Error fetching assigned students' });
    }
};

exports.addGrade = async (req, res) => {
    const { student_id, subject_id, semester_id, marks_obtained, total_marks, grade, remarks } = req.body;
    const staffUserId = req.user.id;

    try {
        // Get staff_id
        const [staff] = await db.promise().query('SELECT id FROM staff WHERE user_id = ?', [staffUserId]);
        if (staff.length === 0 && req.user.role !== 'admin') return res.status(403).json({ message: 'Not a staff member' });
        const gradedBy = staff.length > 0 ? staff[0].id : null; // Admin might not have staff profile?

        // Check enrollment
        const [enrollments] = await db.promise().query(
            'SELECT id FROM enrollments WHERE student_id = ? AND subject_id = ? AND semester_id = ?',
            [student_id, subject_id, semester_id]
        );

        let enrollmentId;
        if (enrollments.length === 0) {
            // Create enrollment if not exists? Or Error?
            // Usually enrollment is done before grading. But requirements didn't specify enrollment flow.
            // Let's auto-enroll for now or return error. 
            // Requirement: "Add academic records for assigned students".
            // Let's create enrollment.
            const [result] = await db.promise().query(
                'INSERT INTO enrollments (student_id, subject_id, semester_id) VALUES (?, ?, ?)',
                [student_id, subject_id, semester_id]
            );
            enrollmentId = result.insertId;
        } else {
            enrollmentId = enrollments[0].id;
        }

        // Insert Grade
        await db.promise().query(
            'INSERT INTO grades (enrollment_id, marks_obtained, total_marks, grade, remarks, graded_by) VALUES (?, ?, ?, ?, ?, ?)',
            [enrollmentId, marks_obtained, total_marks, grade, remarks, gradedBy]
        );

        res.status(201).json({ message: 'Grade added successfully' });

    } catch (error) {
        console.error('Add Grade Error:', error);
        res.status(500).json({ message: 'Error adding grade', error: error.message });
    }
};

exports.markAttendance = async (req, res) => {
    const { student_id, subject_id, semester_id, date, status } = req.body;
    const staffUserId = req.user.id;

    try {
        const [staff] = await db.promise().query('SELECT id FROM staff WHERE user_id = ?', [staffUserId]);
        const markedBy = staff.length > 0 ? staff[0].id : null;

        // Check/Create enrollment
        const [enrollments] = await db.promise().query(
            'SELECT id FROM enrollments WHERE student_id = ? AND subject_id = ? AND semester_id = ?',
            [student_id, subject_id, semester_id]
        );
        let enrollmentId;
        if (enrollments.length === 0) {
            const [result] = await db.promise().query(
                'INSERT INTO enrollments (student_id, subject_id, semester_id) VALUES (?, ?, ?)',
                [student_id, subject_id, semester_id]
            );
            enrollmentId = result.insertId;
        } else {
            enrollmentId = enrollments[0].id;
        }

        // Insert Attendance
        await db.promise().query(
            'INSERT INTO attendance (enrollment_id, date, status, marked_by) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE status = ?',
            [enrollmentId, date, status, markedBy, status]
        );

        res.json({ message: 'Attendance marked successfully' });

    } catch (error) {
        console.error('Mark Attendance Error:', error);
        res.status(500).json({ message: 'Error marking attendance', error: error.message });
    }
};
