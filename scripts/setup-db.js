const fs = require('fs');
const path = require('path');
// Load environment variables FIRST, before importing config
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const snowflake = require('snowflake-sdk');
const snowflakeConfig = require('../snowflakeConfig');

async function runSetup() {
    const sqlPath = path.resolve(__dirname, '../db/setup.sql');
    const sqlScript = fs.readFileSync(sqlPath, 'utf8');

    console.log('Connecting to Snowflake...');

    // Create a single connection for the entire script to avoid multiple handshakes/popups
    const connection = snowflake.createConnection(snowflakeConfig);

    try {
        await new Promise((resolve, reject) => {
            connection.connect((err, conn) => {
                if (err) {
                    console.error('Unable to connect: ' + err.message);
                    reject(err);
                } else {
                    console.log('Successfully connected.');
                    resolve(conn);
                }
            });
        });

        // Split script by semicolon
        const statements = sqlScript
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        for (const statement of statements) {
            console.log('Executing:', statement.substring(0, 50) + '...');
            await new Promise((resolve, reject) => {
                connection.execute({
                    sqlText: statement,
                    complete: (err, stmt, rows) => {
                        if (err) {
                            console.error('Failed to execute statement: ' + err.message);
                            reject(err);
                        } else {
                            resolve(rows);
                        }
                    }
                });
            });
        }

        console.log('Database setup completed successfully.');

    } catch (err) {
        console.error('Database setup failed:', err);
    } finally {
        connection.destroy((err) => {
            if (err) console.error('Unable to disconnect: ' + err.message);
        });
    }
}

runSetup();
