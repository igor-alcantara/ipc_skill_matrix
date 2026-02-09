const snowflakeConfig = {
  account: process.env.SNOWFLAKE_ACCOUNT || 'xyb49585.us-east-1',
  username: process.env.SNOWFLAKE_USERNAME || 'igor.alcantara@ipc-global.com',
  password: process.env.SNOWFLAKE_PASSWORD,
  warehouse: process.env.SNOWFLAKE_WAREHOUSE || 'COMPUTE_WH',
  database: process.env.SNOWFLAKE_DATABASE || 'IPC_Skills_DB',
  schema: process.env.SNOWFLAKE_SCHEMA || 'PUBLIC',
  role: process.env.SNOWFLAKE_ROLE || 'db_creator_role',
  authenticator: process.env.SNOWFLAKE_AUTHENTICATOR, // Optional: 'SNOWFLAKE', 'EXTERNALBROWSER', etc.
};

module.exports = snowflakeConfig;
