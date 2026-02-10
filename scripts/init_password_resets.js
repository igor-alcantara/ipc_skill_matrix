const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env.local' });
const { execute } = require('../lib/db');

async function run() {
    try {
        const sqlPath = path.join(__dirname, 'create_password_resets.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Executing SQL from:', sqlPath);
        // Split by semicolon if multiple statements, but here it is one.
        // Snowflake execute usually handles one statement.

        await execute(sql);
        console.log('Successfully created PASSWORD_RESETS table.');
    } catch (err) {
        console.error('Error executing SQL:', err.message);
        console.error(JSON.stringify(err, null, 2));
    }
}

run();
