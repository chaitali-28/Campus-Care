const express = require("express");

// Create a router
const router = express.Router();

const db = require("../config/db");

//Define health-check route
router.get("/",(req,res)=>{
    res.status(200).json({
        success : true,
        messege : "Campus Care backend is running successfully!"
    });
});





// Check MySQL connection through Express
router.get("/database", async (req, res, next) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS databaseName"
        );

        return res.status(200).json({
            success: true,
            message: "Express connected to MySQL successfully",
            database: rows[0].databaseName
        });

    } catch (error) {
        next(error);
    }
});

//Export router
module.exports = router;