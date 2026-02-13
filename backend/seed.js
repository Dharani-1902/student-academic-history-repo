const db = require('./config/db');
const bcrypt = require('bcrypt');

const seedValues = async () => {
    try {
        // Ensure roles exist (handled by schema, but good to double check or re-insert if needed)
        // Schema.sql has INSERT IGNORE/ON DUPLICATE for roles.

        // Check if admin exists
        const [admins] = await db.promise().query("SELECT * FROM users WHERE email = 'admin@example.com'");

        if (admins.length === 0) {
            console.log('Creating default admin user...');
            const hashedPassword = await bcrypt.hash('admin123', 10);

            // Get Admin Role ID
            const [roles] = await db.promise().query("SELECT id FROM roles WHERE name = 'admin'");
            const adminRoleId = roles[0].id;

            const [userResult] = await db.promise().query(
                'INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)',
                ['admin@example.com', hashedPassword, adminRoleId]
            );

            const userId = userResult.insertId;

            await db.promise().query(
                'INSERT INTO admins (user_id, full_name, phone) VALUES (?, ?, ?)',
                [userId, 'Super Admin', '1234567890']
            );

            console.log('Default Admin created: admin@example.com / admin123');
        } else {
            console.log('Default Admin already exists.');
        }

        process.exit();
    } catch (error) {
        console.error('Seeding error:', error);
        process.exit(1);
    }
};

seedValues();
