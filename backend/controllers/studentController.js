const db = require('../config/db');
const bcrypt = require('bcrypt');

exports.getProfile = async (req, res) => {
    try {
        const [student] = await db.promise().query(`
            SELECT s.*, u.email, d.name as department
            FROM students s
            JOIN users u ON s.user_id = u.id
            LEFT JOIN departments d ON s.department_id = d.id
            WHERE u.id = ?
        `, [req.user.id]);

        if (student.length === 0) {
            return res.status(404).json({ message: 'Student profile not found' });
        }

        res.json(student[0]);
    } catch (error) {
        console.error('Get Profile Error:', error);
        res.status(500).json({ message: 'Error fetching profile' });
    }
};

exports.updateProfile = async (req, res) => {
    const { email, phone } = req.body;
    const userId = req.user.id;

    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        // Update User email
        if (email) {
            await connection.query('UPDATE users SET email = ? WHERE id = ?', [email, userId]);
        }

        // Update Student phone
        if (phone) {
            await connection.query('UPDATE students SET phone = ? WHERE user_id = ?', [phone, userId]);
        }

        await connection.commit();
        res.json({ message: 'Profile updated successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Update Profile Error:', error);
        res.status(500).json({ message: 'Error updating profile' });
    } finally {
        connection.release();
    }
};

exports.getAcademicRecords = async (req, res) => {
    try {
        // Get student_id
        const [student] = await db.promise().query('SELECT id FROM students WHERE user_id = ?', [req.user.id]);
        if (student.length === 0) return res.status(404).json({ message: 'Student not found' });
        const studentId = student[0].id;

        const [records] = await db.promise().query(`
            SELECT 
                sub.name as subject, 
                sub.code as subject_code, 
                sub.credits,
                sem.name as semester,
                g.marks_obtained,
                g.total_marks,
                g.grade,
                g.remarks
            FROM enrollments e
            JOIN subjects sub ON e.subject_id = sub.id
            JOIN semesters sem ON e.semester_id = sem.id
            LEFT JOIN grades g ON e.id = g.enrollment_id
            WHERE e.student_id = ?
            ORDER BY sem.start_date DESC
        `, [studentId]);

        res.json(records);

    } catch (error) {
        console.error('Get Records Error:', error);
        res.status(500).json({ message: 'Error fetching academic records' });
    }
};
