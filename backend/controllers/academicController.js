const db = require('../config/db');

// --- DEPARTMENTS ---
exports.createDepartment = async (req, res) => {
    const { name, code } = req.body;
    try {
        await db.promise().query('INSERT INTO departments (name, code) VALUES (?, ?)', [name, code]);
        res.status(201).json({ message: 'Department created successfully' });
    } catch (error) {
        console.error('Create Department Error:', error);
        res.status(500).json({ message: 'Error creating department', error: error.message });
    }
};

exports.getAllDepartments = async (req, res) => {
    try {
        const [departments] = await db.promise().query('SELECT * FROM departments');
        res.json(departments);
    } catch (error) {
        console.error('Get Departments Error:', error);
        res.status(500).json({ message: 'Error fetching departments' });
    }
};

// --- SEMESTERS ---
exports.createSemester = async (req, res) => {
    const { name, start_date, end_date } = req.body;
    try {
        await db.promise().query('INSERT INTO semesters (name, start_date, end_date) VALUES (?, ?, ?)', [name, start_date, end_date]);
        res.status(201).json({ message: 'Semester created successfully' });
    } catch (error) {
        console.error('Create Semester Error:', error);
        res.status(500).json({ message: 'Error creating semester', error: error.message });
    }
};

exports.getAllSemesters = async (req, res) => {
    try {
        const [semesters] = await db.promise().query('SELECT * FROM semesters ORDER BY start_date DESC');
        res.json(semesters);
    } catch (error) {
        console.error('Get Semesters Error:', error);
        res.status(500).json({ message: 'Error fetching semesters' });
    }
};

// --- SUBJECTS ---
exports.createSubject = async (req, res) => {
    const { name, code, credits, department_id, semester_id } = req.body;
    try {
        await db.promise().query(
            'INSERT INTO subjects (name, code, credits, department_id, semester_id) VALUES (?, ?, ?, ?, ?)',
            [name, code, credits, department_id, semester_id]
        );
        res.status(201).json({ message: 'Subject created successfully' });
    } catch (error) {
        console.error('Create Subject Error:', error);
        res.status(500).json({ message: 'Error creating subject', error: error.message });
    }
};

exports.getAllSubjects = async (req, res) => {
    try {
        const [subjects] = await db.promise().query(`
            SELECT s.*, d.name as department, sem.name as semester 
            FROM subjects s
            LEFT JOIN departments d ON s.department_id = d.id
            LEFT JOIN semesters sem ON s.semester_id = sem.id
        `);
        res.json(subjects);
    } catch (error) {
        console.error('Get Subjects Error:', error);
        res.status(500).json({ message: 'Error fetching subjects' });
    }
};
