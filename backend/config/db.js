// Load environment variables from .env
require("dotenv").config();

// Import the Promise-based MySQL driver
const mysql = require("mysql2/promise");

// Create a connection pool
const pool = mysql.createPool({
    host : process.env.DB_HOST,
    user : process.env.DB_USER,
    password : process.env.DB_PASSWORD,
    database : process.env.DB_NAME,
    port : Number(process.env.DB_PORT),

    waitForConnections : true,
    connectionLimit : 10, // Pool can manage up to 10 connections simulataneously
    queueLimit : 0 // unlimited
});

// Export the pool so other files can use it
module.exports = pool;