const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });
const { execute } = require('../lib/db');
const { hashPassword } = require('../lib/auth');

const ADMIN_EMAIL = 'igor.alcantara@ipc-global.com';
const ADMIN_PASSWORD = 'AdminPassword123!';
const ADMIN_FIRST_NAME = 'Igor';
const ADMIN_LAST_NAME = 'Alcantara';

async function createAdmin() {
    try {
        console.log(`Creating admin user: ${ADMIN_EMAIL}`);

        // 1. Check if employee exists, if not create
        const checkEmp = await execute('SELECT * FROM Employees WHERE email = ?', [ADMIN_EMAIL]);
        if (checkEmp.length === 0) {
            console.log('Inserting Employee record...');
            await execute(
                'INSERT INTO Employees (first_name, last_name, email, title) VALUES (?, ?, ?, ?)',
                [ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_EMAIL, 'System Administrator']
            );
        } else {
            console.log('Employee record already exists.');
        }

        // 2. Hash password
        const hashedPassword = await hashPassword(ADMIN_PASSWORD);

        // 3. Create or Update User record
        const checkUser = await execute('SELECT * FROM Users WHERE email = ?', [ADMIN_EMAIL]);
        if (checkUser.length === 0) {
            console.log('Inserting User record...');
            await execute(
                'INSERT INTO Users (email, password_hash, role) VALUES (?, ?, ?)',
                [ADMIN_EMAIL, hashedPassword, 'Admin']
            );
            console.log('Admin user created successfully.');
        } else {
            console.log('User record already exists. Updating password...');
            await execute(
                'UPDATE Users SET password_hash = ?, role = ? WHERE email = ?',
                [hashedPassword, 'Admin', ADMIN_EMAIL]
            );
            console.log('Admin user updated successfully.');
        }

        console.log('------------------------------------------------');
        console.log(`Login Email: ${ADMIN_EMAIL}`);
        console.log(`Login Password: ${ADMIN_PASSWORD}`);
        console.log('------------------------------------------------');

    } catch (err) {
        console.error('Failed to create admin user:', err);
    }
}

createAdmin();
