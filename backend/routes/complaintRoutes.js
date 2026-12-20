
const express = require("express");

const router = express.Router();

const validateComplaint = require("../middleware/validateComplaint");
const db = require("../config/db");
const authenticateToken = require('../middleware/authMiddleware');
const authorizeRole = require('../middleware/authorizeRole');

router.use(authenticateToken);
// Router-level middleware
router.use((req , res , next )=>{
    console.log("Complaint router accessed");
    next();
});


// GET all complaints with filters, search, sorting and pagination

router.get('/', authorizeRole('authority'), async (req, res) => {
    try {

        // Step 1: Get filters from URL
        const {
            status,
            category,
            search,
            sort,
            page = "1",
            limit = "10"
        } = req.query;


        // Step 2: Create conditions and values arrays
        const conditions = [];
        const values = [];


        // Step 3: Validate and add status condition
        if (status !== undefined) {

            if (typeof status !== "string" || !status.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid status"
                });
            }

            conditions.push("status = ?");
            values.push(status.trim());
        }


        // Step 4: Validate and add category condition
        if (category !== undefined) {

            if (typeof category !== "string" || !category.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid category"
                });
            }

            conditions.push("category = ?");
            values.push(category.trim());
        }


        // Step 5: Validate and add search condition
        if (search !== undefined) {

            if (typeof search !== "string" || !search.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid search keyword"
                });
            }

            conditions.push("(title LIKE ? OR location LIKE ?)");

            values.push(`%${search.trim()}%`);
            values.push(`%${search.trim()}%`);
        }


        // Step 6: Validate page number
        const pageNumber = Number(page);

        if (!Number.isInteger(pageNumber) || pageNumber <= 0) {
            return res.status(400).json({
                success: false,
                message: "Page must be a positive integer"
            });
        }


        // Step 7: Validate limit
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(limitNumber) ||
            limitNumber <= 0 ||
            limitNumber > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Limit must be between 1 and 100"
            });
        }


        // Step 8: Validate sorting
        if (
            sort !== undefined &&
            (typeof sort !== "string" ||
            !["latest", "oldest"].includes(sort))
        ) {
            return res.status(400).json({
                success: false,
                message: "Sort must be latest or oldest"
            });
        }


        // Step 9: Calculate offset
        const offset = (pageNumber - 1) * limitNumber;


        // Step 10: Prepare sorting order
        const sortOrder = sort === "oldest" ? "ASC" : "DESC";


        // Step 11: Prepare SQL query
        let sql = "SELECT * FROM complaints";

        if (conditions.length > 0) {
            sql += " WHERE " + conditions.join(" AND ");
        }


        // Step 12: Add sorting and pagination
        sql += ` ORDER BY created_at ${sortOrder} LIMIT ? OFFSET ?`;


        // Step 13: Prepare query values
        const queryValues = [
            ...values,
            limitNumber,
            offset
        ];


// Step 14: Prepare COUNT query
let countSql = "SELECT COUNT(*) AS total FROM complaints";

// Apply the same filters to COUNT query
if (conditions.length > 0) {
    countSql += " WHERE " + conditions.join(" AND ");
}

// Step 15: Execute COUNT query
const [countRows] = await db.execute(countSql, values);

// Get total matching complaints
const totalComplaints = Number(countRows[0].total);

// Step 16: Calculate total pages
const totalPages = Math.ceil(totalComplaints / limitNumber);



        // Step 14: Execute SQL query
        const [rows] = await db.execute(sql, queryValues);


        // Step 15: Send successful response
        
return res.status(200).json({
    success: true,
    message: "All complaints fetched successfully",

    totalComplaints: totalComplaints,
    currentPage: pageNumber,
    limit: limitNumber,
    totalPages: totalPages,

    complaints: rows
});


    }

    catch (error) {

        console.log("Database error:", error);
        console.log("Error code:", error.code);

        next(error);
    }
});



// GET - Fetch complaints belonging to the logged-in student

router.get('/my-complaints', authorizeRole('student'), async (req, res, next) => {
    try {
        // Step 1: Get logged-in student's ID from JWT
        const userId = req.user.userId;

        // Step 2: Prepare SQL query
        const sql = `
            SELECT *
            FROM complaints
            WHERE user_id = ?
        `;

        // Step 3: Execute query
        const [complaints] = await db.execute(sql, [userId]);

        // Step 4: Send response
        return res.status(200).json({
            success: true,
            count: complaints.length,
            complaints: complaints
        });

    } catch (error) {
        next(error);
    }
});


// GET a particular complaint using its ID

router.get("/:id", async (req, res, next) => {
    try{
        // Step 1: Get ID from URL
        const complaintId = Number(req.params.id);
        
          // Step 2: Validate the ID
    if (!Number.isInteger(complaintId) || complaintId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid complaint ID"
        });
    }

    // Step 3: Find complaint in MySQL
    const [rows] = await db.execute("SELECT * FROM complaints WHERE id = ?",[complaintId]);

    // Step 4: Check whether complaint exists
    if(rows.length==0)
    {
        return res.status(400).json({
            success : false,
            message : "Complaint not found"
        
        });
    }

    // Step 5: Return the matching complaint

    return res.status(200).json({
        success  : true,
        message : "complaint fetched successfully",
        complaint : rows[0]
    });
    }
    catch(error)
    {
        next(error);
    
    }
    
});


// POST - Create a new complaint

router.post("/", validateComplaint, async (req, res, next) => {
    try{
    // Step 1: Get validated data from request body
    const { title, category, location, description } = req.body;

    //prepare sql query
    const sql = `INSERT INTO complaints
                 (title, category, location, description, user_id)
                 VALUES(?, ?, ?, ?, ?)`;
    
    // Step 3: Prepare values for placeholders             
    const values = [
        title.trim(),
        category.trim(),
        location.trim(),
        description.trim(),
        req.user.userId
    ];
    
    // Step 4: Execute the insert query
    const [result] = await db.execute(sql, values);

    // Step 5: Create a new complaint object
    const newComplaint = {
        id: result.insertId,
        title: title.trim(),
        category: category.trim(),
        location: location.trim(),
        description: description.trim(),
        status: "Pending",
        user_id: req.user.userId
    };

    // Step 5: Send success response
    return res.status(201).json({
        success: true,
        message: "Complaint submitted successfully",
        complaint: newComplaint
    });

}
catch(error)
{
    // Forward database errors to error-handling middleware
    next(error);
}

});




// PUT - Update an existing complaint

router.put(
    "/:id",
    authorizeRole("student", "authority"),
    validateComplaint,
    async (req, res, next) => {
    try
    {
    // Step 1: Get complaint ID from URL
    const complaintId = Number(req.params.id);

    // Step 2: Validate complaint ID
    if (!Number.isInteger(complaintId) || complaintId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid complaint ID"
        });
    }

    // Step 3: Get updated details from request body
    const{title,category,location,description} = req.body;

    // Step 4: Check whether complaint exists
    const [existingComplaint] = await db.execute(
    "SELECT id, user_id FROM complaints WHERE id = ?",
    [complaintId]
);

    if(existingComplaint.length===0)
    {
        return res.status(404).json({
            success : false,
            message : "Complaint not found"
        });
    }

    // Check whether the student owns this complaint
if (
    req.user.role === "student" &&
    Number(existingComplaint[0].user_id) !== Number(req.user.userId)
) {
    return res.status(403).json({
        success: false,
        message: "You are not allowed to update this complaint."
    });
}

   // Step 5: Prepare UPDATE query based on user role

let sql;
let values;

if (req.user.role === "student") {

    sql = `UPDATE complaints
           SET
           title = ?,
           category = ?,
           location = ?,
           description = ?
           WHERE id = ? AND user_id = ?`;

    values = [
        title.trim(),
        category.trim(),
        location.trim(),
        description.trim(),
        complaintId,
        req.user.userId
    ];

} else {

    sql = `UPDATE complaints
           SET
           title = ?,
           category = ?,
           location = ?,
           description = ?
           WHERE id = ?`;

    values = [
        title.trim(),
        category.trim(),
        location.trim(),
        description.trim(),
        complaintId
    ];
}

// Step 6: Execute UPDATE query
const [result] = await db.execute(sql, values);

    //Step 8: Fetch updated complaint
    const [updatedRows] = await db.execute(
        "SELECT * FROM complaints WHERE id = ?",
        [complaintId]
    );

    // Step 7: Send response
    return res.status(200).json({
        success: true,
        message: "Complaint updated successfully",
        affectRows : result.affectedRows,
        complaint: updatedRows[0]
    });
}
catch(error)
{
    next(error);
}

});



// DELETE - Remove an existing complaint

router.delete(
    "/:id",
    authorizeRole("student", "authority"),
    async (req, res, next) => {
        try {
            // Step 1: Get complaint ID from URL
            const complaintId = Number(req.params.id);

            // Step 2: Validate complaint ID
            if (!Number.isInteger(complaintId) || complaintId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid complaint ID"
                });
            }

            // Step 3: Check whether complaint exists
            const [existingComplaint] = await db.execute(
                "SELECT id, user_id FROM complaints WHERE id = ?",
                [complaintId]
            );

            if (existingComplaint.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Complaint not found"
                });
            }

            // Step 4: Check complaint ownership
            if (
                req.user.role === "student" &&
                Number(existingComplaint[0].user_id) !== Number(req.user.userId)
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to delete this complaint."
                });
            }

            // Step 5: Prepare DELETE query based on role
            let sql;
            let values;

            if (req.user.role === "student") {
                sql = `DELETE FROM complaints
                       WHERE id = ? AND user_id = ?`;

                values = [complaintId, req.user.userId];

            } else {
                sql = `DELETE FROM complaints
                       WHERE id = ?`;

                values = [complaintId];
            }

            // Step 6: Execute DELETE query
            const [result] = await db.execute(sql, values);

            // Step 7: Check whether complaint was deleted
            if (result.affectedRows === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Complaint not found or could not be deleted"
                });
            }

            // Step 8: Send success response
            return res.status(200).json({
                success: true,
                message: "Complaint deleted successfully",
                deletedComplaintId: complaintId
            });

        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
