const db = require('../config/db');
const bcrypt = require('bcrypt');

// --- STAFF MANAGEMENT ---

exports.createStaff = async (req, res) => {
    const { email, password, full_name, phone, department_id } = req.body;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        // 1. Create User
        const hashedPassword = await bcrypt.hash(password, 10);
        const [roles] = await connection.query("SELECT id FROM roles WHERE name = 'staff'");
        const [userResult] = await connection.query(
            'INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)',
            [email, hashedPassword, roles[0].id]
        );
        const userId = userResult.insertId;

        // 2. Create Staff Profile
        await connection.query(
            'INSERT INTO staff (user_id, full_name, phone, department_id) VALUES (?, ?, ?, ?)',
            [userId, full_name, phone, department_id || null]
        );

        await connection.commit();
        res.status(201).json({ message: 'Staff created successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Create Staff Error:', error);
        res.status(500).json({ message: 'Error creating staff', error: error.message });
    } finally {
        connection.release();
    }
};

exports.getAllStaff = async (req, res) => {
    try {
        const [staff] = await db.promise().query(`
            SELECT s.id, s.full_name, s.phone, u.email, d.name as department
            FROM staff s
            JOIN users u ON s.user_id = u.id
            LEFT JOIN departments d ON s.department_id = d.id
        `);
        res.json(staff);
    } catch (error) {
        console.error('Get All Staff Error:', error);
        res.status(500).json({ message: 'Error fetching staff' });
    }
};

// --- STUDENT MANAGEMENT ---

exports.createStudent = async (req, res) => {
    const { email, password, full_name, phone, enrollment_number, department_id, admission_date } = req.body;
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();

        // 1. Create User
        const hashedPassword = await bcrypt.hash(password, 10);
        const [roles] = await connection.query("SELECT id FROM roles WHERE name = 'student'");
        const [userResult] = await connection.query(
            'INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)',
            [email, hashedPassword, roles[0].id]
        );
        const userId = userResult.insertId;

        // 2. Create Student Profile
        await connection.query(
            'INSERT INTO students (user_id, full_name, phone, enrollment_number, department_id, admission_date) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, full_name, phone, enrollment_number, department_id || null, admission_date]
        );

        await connection.commit();
        res.status(201).json({ message: 'Student created successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Create Student Error:', error);
        res.status(500).json({ message: 'Error creating student', error: error.message });
    } finally {
        connection.release();
    }
};

exports.getAllStudents = async (req, res) => {
    try {
        const [students] = await db.promise().query(`
            SELECT s.id, s.full_name, s.phone, s.enrollment_number, u.email, d.name as department, s.current_semester
            FROM students s
            JOIN users u ON s.user_id = u.id
            LEFT JOIN departments d ON s.department_id = d.id
        `);
        res.json(students);
    } catch (error) {
        console.error('Get All Students Error:', error);
        res.status(500).json({ message: 'Error fetching students' });
    }
};

exports.assignStudentToStaff = async (req, res) => {
    const { staff_id, student_id } = req.body;
    try {
        await db.promise().query(
            'INSERT INTO staff_student_assignments (staff_id, student_id) VALUES (?, ?)',
            [staff_id, student_id]
        );
        res.json({ message: 'Student assigned to staff successfully' });
    } catch (error) {
        console.error('Assign Student Error:', error);
        res.status(500).json({ message: 'Error assigning student', error: error.message });
    }
};
