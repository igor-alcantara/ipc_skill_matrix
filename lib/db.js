const snowflake = require('snowflake-sdk');
const snowflakeConfig = require('../snowflakeConfig');

function execute(sqlText, binds = []) {
    return new Promise((resolve, reject) => {
        const connection = snowflake.createConnection(snowflakeConfig);

        connection.connect((err, conn) => {
            if (err) {
                console.error('Unable to connect: ' + err.message);
                reject(err);
                return;
            }

            conn.execute({
                sqlText: sqlText,
                binds: binds,
                complete: (err, stmt, rows) => {
                    if (err) {
                        console.error('Failed to execute statement due to the following error: ' + err.message);
                        reject(err);
                    } else {
                        resolve(rows);
                    }
                    // Close connection after execution
                    conn.destroy((err, conn) => {
                        if (err) {
                            console.error('Unable to disconnect: ' + err.message);
                        }
                    });
                }
            });
        });
    });
}

module.exports = { execute };
