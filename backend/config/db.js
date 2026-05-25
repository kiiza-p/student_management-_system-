require('dotenv').config();
const mysql = require('mysql2');

// Use a pool instead of a single connection — more reliable
const pool = mysql.createPool({
  host:               process.env.DB_HOST     || 'localhost',
  user:               process.env.DB_USER     || 'root',
  password:           process.env.DB_PASSWORD || '',
  database:           process.env.DB_NAME     || 'student_management',
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
});

const formatError = (err) => {
  if (!err) return 'Unknown error';
  return err.message || JSON.stringify(err);
};

const setupDatabase = () => {
  // First create the DB if it doesn't exist using a temp connection
  const tempConn = mysql.createConnection({
    host:     process.env.DB_HOST     || 'localhost',
    user:     process.env.DB_USER     || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  tempConn.connect((err) => {
    if (err) {
      console.error('Error connecting to MySQL:', formatError(err));
      return;
    }

    tempConn.query('CREATE DATABASE IF NOT EXISTS student_management', (err) => {
      if (err) { console.error('Error creating database:', formatError(err)); return; }

      tempConn.end();
      console.log('Connected to MySQL server');

      // Now set up the table using the pool
      const createUsersTable = `
        CREATE TABLE IF NOT EXISTS users (
          id         INT AUTO_INCREMENT PRIMARY KEY,
          firstName  VARCHAR(255) NOT NULL,
          lastName   VARCHAR(255) NOT NULL,
          username   VARCHAR(255) NOT NULL,
          email      VARCHAR(255) NOT NULL UNIQUE,
          password   VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE KEY unique_username (username)
        )
      `;

      pool.query(createUsersTable, (err) => {
        if (err) { console.error('Error creating users table:', formatError(err)); return; }

        // Check for old 'name' and missing 'username' columns and migrate if needed
        pool.query("SHOW COLUMNS FROM users LIKE 'name'", (err, cols) => {
          if (err) { console.error('Error checking columns:', formatError(err)); return; }

          const checkUsername = () => {
            pool.query("SHOW COLUMNS FROM users LIKE 'username'", (err, usernameCols) => {
              if (err) { console.error('Error checking username column:', formatError(err)); return; }

              if (usernameCols.length === 0) {
                console.log('Adding missing username column to users table...');
                pool.query("ALTER TABLE users ADD COLUMN username VARCHAR(255) NOT NULL DEFAULT '' AFTER lastName", (err) => {
                  if (err) {
                    console.error('Error adding username column:', formatError(err));
                  } else {
                    console.log('username column added successfully');
                  }
                });
              }
            });
          };

          if (cols.length > 0) {
            console.log('Old schema detected. Migrating...');
            const steps = [
              "ALTER TABLE users ADD COLUMN firstName VARCHAR(255) NOT NULL DEFAULT '' AFTER id",
              "ALTER TABLE users ADD COLUMN lastName VARCHAR(255) NOT NULL DEFAULT '' AFTER firstName",
              "UPDATE users SET firstName = SUBSTRING_INDEX(name, ' ', 1), lastName = IF(LOCATE(' ', name) > 0, SUBSTRING(name, LOCATE(' ', name)+1), '')",
              "ALTER TABLE users DROP COLUMN name",
            ];

            let i = 0;
            const runNext = () => {
              if (i >= steps.length) {
                console.log('Name migration complete. Checking username column...');
                checkUsername();
                return;
              }
              pool.query(steps[i], (err) => {
                if (err) console.warn(`Step ${i + 1} skipped: ${err.message}`);
                else     console.log(`Step ${i + 1} done`);
                i++;
                runNext();
              });
            };
            runNext();
          } else {
            console.log('Database and users table are ready');
            checkUsername();
          }
        });
      });
    });
  });
};

setupDatabase();

module.exports = pool;
