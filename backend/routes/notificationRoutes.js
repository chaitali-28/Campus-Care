const express = require("express");
const router = express.Router();

const db = require("../config/db");
const authenticateToken = require("../middleware/authMiddleware");

//Protect all notification routes
router.use(authenticateToken);

//Get - Fetch notification of logged in user

router.get("/",async (req, res, next)=>{
    try 
    {
        //1 : Get logged - in user's ID from JWT
        const userId= req.user.userId;

        //2 : Prepare SQL query
        const sql = `
        SELECT *
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
        `;

        //3 : Execute query
        const [notifications] = await db.execute(sql, [userId]);

        //4 : Send response
        return res.status(200).json({
            success : true,
            count : notifications.length,
            notifications : notifications
        });
    }
    catch(error)
    {
        next(error);

    }
});

//Patch - Mark one notification as read
router.patch("/:id/read",async (req,res,next)=>{
    try
    {
        //1 : Get notification ID from url
        const notificationId = req.params.id;

        //2 : Get Logged-in users's ID from JWT
        const userId = req.user.userId;

        //3 : Validate notification ID
        if(!Number.isInteger(Number(notificationId)) || Number(notificationId) <= 0)
        {
            return res.status(400).json({
                success : false,
                message : "Invalid notification ID"
            });
        }

        //4 : Prepare SQL query
        const sql = `
        UPDATE notifications
        SET is_read = TRUE
        WHERE id = ? AND user_id = ? 
        `;


        //5 : Execute query
        const [result] = await db.execute(sql,[notificationId,userId]);

        //6 : Check whether notification exists and belongs to user
        if(result.affectedRows === 0)
        {
             return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

          // Step 7: Send response
        return res.status(200).json({
            success: true,
            message: "Notification marked as read successfully"
        });
    }
    catch(error)
    {
        next(error);
    }
});

// PATCH - Mark all notifications as read
router.patch("/read-all", async (req, res, next) => {
    try {
        // Step 1: Get logged-in user's ID
        const userId = req.user.userId;

        // Step 2: Prepare SQL query
        const sql = `
            UPDATE notifications
            SET is_read = TRUE
            WHERE user_id = ? AND is_read = FALSE
        `;

        // Step 3: Execute query
        const [result] = await db.execute(sql, [userId]);

        // Step 4: Send response
        return res.status(200).json({
            success: true,
            message: "All notifications marked as read successfully",
            updatedCount: result.affectedRows
        });
    }
    catch (error) {
        next(error);
    }
});

module.exports = router;