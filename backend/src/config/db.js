// NOTE: dotenv is loaded in server.js BEFORE this module is required.
// Do NOT call require('dotenv').config() here — it can load stale values.
const mysql = require('mysql2');

// ── Env Diagnostics ────────────────────────────────────────
// Printed once at startup so you can confirm variables are loaded correctly.
const dbHost     = process.env.DB_HOST     || 'localhost';
const dbPort     = parseInt(process.env.DB_PORT) || 3306;
const dbUser     = process.env.DB_USER     || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName     = process.env.DB_NAME     || 'smart_parking_db';

console.log('\n🔧 [db.js] MySQL config loaded from environment:');
console.log(`   DB_HOST     = ${dbHost}`);
console.log(`   DB_PORT     = ${dbPort}`);
console.log(`   DB_USER     = ${dbUser}`);
console.log(`   DB_PASSWORD = ${dbPassword ? dbPassword[0] + '*'.repeat(dbPassword.length - 1) : '(empty — no password set)'}`);
console.log(`   DB_NAME     = ${dbName}\n`);

const pool = mysql.createPool({
    host:     dbHost,
    port:     dbPort,
    user:     dbUser,
    password: dbPassword,
    database: dbName,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Convert pool to use promises
const promisePool = pool.promise();

/**
 * Verifies database connectivity on startup.
 * Called once from server.js after the HTTP server is ready.
 */
const testConnection = async () => {
    try {
        const connection = await promisePool.getConnection();
        console.log(`✅ Database connected successfully → ${dbHost}:${dbPort}/${dbName}`);
        connection.release();
    } catch (err) {
        console.error('❌ MySQL connection failed:', err.message);

        // Specific hint for the most common error
        if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('\n🔑 ACCESS DENIED — the password in backend/.env does not match your MySQL root password.');
            console.error('   Fix: Open backend/.env and set DB_PASSWORD=<your-actual-mysql-password>');
            console.error('   If you have NO password, leave DB_PASSWORD= empty AND run in MySQL:');
            console.error('   ALTER USER \'root\'@\'localhost\' IDENTIFIED WITH mysql_native_password BY \'\';');
        }

        console.error('\n🔧 Full troubleshooting checklist:');
        console.error('   1. Is MySQL running?        → brew services start mysql  (or: mysql.server start)');
        console.error('   2. DB_PASSWORD set in .env? → open backend/.env and verify the value');
        console.error(`   3. Database exists?         → mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS ${dbName}"`);
        console.error('   4. Localhost vs 127.0.0.1   → try DB_HOST=127.0.0.1 in .env if localhost hangs\n');
        // Do NOT crash the server — let it run so routes still respond
    }
};

module.exports = { db: promisePool, testConnection };
