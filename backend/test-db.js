
const db = require("./config/db");

async function testConnection() {
    let connection;

    try {
        // Get a connection from the pool
        connection = await db.getConnection();

        console.log("MySQL connected successfully!");

        // Ask MySQL which database is currently selected
        const [rows] = await connection.query(
            "SELECT DATABASE() AS databaseName"
        );

        console.log("Connected database:", rows[0].databaseName);

    } catch (error) {
        console.error("Database connection failed:");
        console.error(error.message);

    } finally {
        // Return the connection to the pool
        if (connection) {
            connection.release();
        }

        // Close the pool because this is a standalone test
        await db.end();
    }
}

testConnection();
