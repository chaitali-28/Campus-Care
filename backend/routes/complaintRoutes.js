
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

// Get - View complaints assignes to the logged-in worker

router.get(
    "/assigned",
    authorizeRole("worker"),
    async (req, res, next) => {
        try {
            // step1 : Get logged-in worker's ID from jwt
            const workerId = req.user.userId;

            //step 2 : Fetch complaints assigned to this worker
            const sql = `
            SELECT * FROM complaints 
            WHERE assigned_to = ?
            `;

            const[complaints] = await db.execute(sql,[workerId]);

            //step 3 : Send response
            return res.status(200).json({
                success : true,
                count : complaints.length,
                complaints : complaints
            });

        }
        catch(error)
        {
            next(error);
        }
    }

);

//Get - View complaint status history

router.get(
    "/:id/history",
    authorizeRole("student", "worker", "authority"),
    async (req, res, next) =>{
        try {
            //step 1 : Get complaint ID from url
            const complaint_id = Number(req.params.id);

            //step 2 : Validate complaint ID

            if(!Number.isInteger(complaint_id) || complaint_id <= 0)
            {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid complaint ID."
                });
            }

             // Step 3: Check whether complaint exists

            const [existingComplaint] = await db.execute(
                `SELECT id, user_id, assigned_to
                 FROM complaints
                 WHERE id = ?`,
                [complaint_id]
            );

            if (existingComplaint.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Complaint not found."
                });

            }

            // Step 4: Get logged-in user's ID and role

            const userId = req.user.userId;
            const userRole = req.user.role;


            // Step 5: Check student ownership

            if (
                userRole === "student" &&
                Number(existingComplaint[0].user_id) !== Number(userId)
            ) {

                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to view this complaint history."
                });

            }


            // Step 6: Check worker assignment

            if (
                userRole === "worker" &&
                Number(existingComplaint[0].assigned_to) !== Number(userId)
            ) {

                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to view this complaint history."
                });

            }
            // Step 7: Fetch complaint status history

            const [history] = await db.execute(
                `SELECT *
                 FROM complaint_status_history
                 WHERE complaint_id = ?
                 ORDER BY changed_at ASC, id ASC`,
                [complaint_id]
            );

            // Step 8: Send response

            return res.status(200).json({

                success: true,

                complaintId: complaint_id,

                count: history.length,

                history: history

            });

        }
        catch(error)
        {
            next(error)
        }
    }
);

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

    let connection;
    let transactionStarted = false;

    try {

        // Step 1: Get validated data from request body
        const { title, category, location, description } = req.body;

        // Step 2: Get a dedicated database connection
        connection = await db.getConnection();

        // Step 3: Start transaction
        await connection.beginTransaction();
        transactionStarted = true;

        // Step 4: Prepare complaint INSERT query
        const sql = `
            INSERT INTO complaints
            (title, category, location, description, user_id)
            VALUES (?, ?, ?, ?, ?)
        `;

        // Step 5: Prepare values
        const values = [
            title.trim(),
            category.trim(),
            location.trim(),
            description.trim(),
            req.user.userId
        ];

        // Step 6: Insert complaint
        const [result] = await connection.execute(sql, values);

        // Step 7: Get newly generated complaint ID
        const complaintId = result.insertId;

        // Step 8: Prepare initial history INSERT query
        const historySql = `
            INSERT INTO complaint_status_history
            (complaint_id, old_status, new_status, changed_by, comment)
            VALUES (?, ?, ?, ?, ?)
        `;

        // Step 9: Prepare initial history values
        const historyValues = [
            complaintId,
            null,
            "Pending",
            req.user.userId,
            "Complaint submitted by student."
        ];

        // Step 10: Insert initial status history
        await connection.execute(historySql, historyValues);

        // Step 11: Create notification for the student
const notificationSql = `
    INSERT INTO notifications
    (user_id, complaint_id, message)
    VALUES (?, ?, ?)
`;

const notificationValues = [
    req.user.userId,
    complaintId,
    `Your complaint "${title.trim()}" has been submitted successfully.`
];

await connection.execute(
    notificationSql,
    notificationValues
);

        // Step 11: Commit transaction
        await connection.commit();
        transactionStarted = false;

        // Step 12: Create complaint response object
        const newComplaint = {
            id: complaintId,
            title: title.trim(),
            category: category.trim(),
            location: location.trim(),
            description: description.trim(),
            status: "Pending",
            user_id: req.user.userId
        };

        // Step 13: Send success response
        return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            complaint: newComplaint
        });

    }
    catch (error) {

        // Rollback if transaction is still active
        if (connection && transactionStarted) {

            try {
                await connection.rollback();
            }
            catch (rollbackError) {
                next(rollbackError);
                return;
            }

        }

        // Forward error to error-handling middleware
        next(error);

    }
    finally {

        // Release connection back to the connection pool
        if (connection) {
            connection.release();
        }

    }

});


//Post - Assign a complaint to a worker

// router.post("/:id/assign",
//     authorizeRole("authority"),
//     async(req, res, next)=>{
//         try {
//             //step 1 : Get complaint ID from url
//             const complaintId = Number(req.params.id);
            
//             // step2 : Validate complaint ID
//             if(!Number.isInteger(complaintId) || complaintId<=0)
//             {
//                 return res.status(400).json({
//                     success : false,
//                     message : "Please provide a valid complaint ID"
//                 });
//             }

//            // Step 3: Get worker ID from request body

// const workerId = Number(req.body.workerId);

// // Step 4: Validate worker ID
// if (!Number.isInteger(workerId) || workerId <= 0) {
//     return res.status(400).json({
//         success: false,
//         message: "Please provide a valid worker ID"
//     });
// }
//            //5 : Get a ddedicated db connection   
//            connection = await db.getConnection();

//            //6 : Start transaction
//            await connection.beginTransaction();
//            transactionStarted = true;

//             //step 7 : Check whether complaint exists
//             const[existingComplaint] = await db.execute(
//                 "SELECT id FROM complaints WHERE id = ? FOR UPDATE",
//                 [complaintId]
//             );

//             if(existingComplaint.length === 0)
//             {
//                 await connection.rollback();
//                 transactionStarted = false;

//                 return res.status(404).json({
//                     success : false,
//                     message : "Complaint not found"
//                 });
//             }

//             //step 8 : Check whether the user exists and is a worker
//             const[worker] = await db.execute(
//                 "SELECT id, name FROM users WHERE id = ? AND role = ?",
//                 [workerId, "worker"]
//             );

//             if(worker.length === 0)
//             {
//                 await db.connection.rollback();
//                 transactionStarted = false;

//                 return res.status(404).json({
//                     success : false,
//                     message : "Worker not found. Please provide a valid worker ID."
//                 });
//             }

//             //step 9 : Assign worker to complaint
//             const updatesql = `
//             UPDATE complaints
//             SET assigned_to = ?
//             WHERE id = ?
//             `;

//             await connection.execute(
//             updatesql,
//             [workerId, complaintId]);

//             //10 : Create notification fro the assigned worker
//             const notificationSql = `
//             INSERT INTO notifications
//             (user_id, complaint_id, message)
//             VALUES(?, ?, ?)
//             `;
//             const message = "A new complaint has been assigned to you";

//             await connection.execute(
//                 notificationSql,
//                 [workerId, complaintId, message]
//             );

//             //step 11 : Fetch updated complaint
//             const [updatedComplaint] = await connection.execute(
//                 "SELECT *FROM complaints WHERE id = ?",
//                 [complaintId]
//             );

//             //12 : Commit transaction
//             await connection.commit();
//             transactionStarted = false;

//             //step 13 : Send success response
//             return res.status(200).json({
//                 success : true,
//                 message : "Worker assigned successfully",
//                 assignedWorker : worker[0]
//             });

//         }
//          catch (error) {

//             // Rollback if transaction is still active
//             if (connection && transactionStarted) {
//                 await connection.rollback();
//                 transactionStarted = false;
//             }

//             next(error);
//         }
//         finally {

//             // Release database connection
//             if (connection) {
//                 connection.release();
//             }
//         }

//     }
// );


// POST - Assign a complaint to a worker

router.post(
    "/:id/assign",
    authorizeRole("authority"),
    async (req, res, next) => {

        let connection;
        let transactionStarted = false;

        try {

            // Step 1: Get complaint ID from URL
            const complaintId = Number(req.params.id);

            if (!Number.isInteger(complaintId) || complaintId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid complaint ID"
                });
            }

            // Step 2: Get worker ID from request body
            const workerId = Number(req.body.workerId);

            if (!Number.isInteger(workerId) || workerId <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid worker ID"
                });
            }

            // Step 3: Get dedicated database connection
            connection = await db.getConnection();

            // Step 4: Start transaction
            await connection.beginTransaction();
            transactionStarted = true;

            // Step 5: Check whether complaint exists
            const [existingComplaint] = await connection.execute(
                "SELECT id FROM complaints WHERE id = ? FOR UPDATE",
                [complaintId]
            );

            if (existingComplaint.length === 0) {

                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    success: false,
                    message: "Complaint not found"
                });
            }

            // Step 6: Check whether user exists and is a worker
            const [worker] = await connection.execute(
                "SELECT id, name FROM users WHERE id = ? AND role = ?",
                [workerId, "worker"]
            );

            if (worker.length === 0) {

                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    success: false,
                    message: "Worker not found. Please provide a valid worker ID."
                });
            }

            // Step 7: Assign worker to complaint
            const updateSql = `
                UPDATE complaints
                SET assigned_to = ?
                WHERE id = ?
            `;

            await connection.execute(
                updateSql,
                [workerId, complaintId]
            );

            // Step 8: Create notification for assigned worker
            const notificationSql = `
                INSERT INTO notifications
                (user_id, complaint_id, message)
                VALUES (?, ?, ?)
            `;

            await connection.execute(
                notificationSql,
                [
                    workerId,
                    complaintId,
                    "A new complaint has been assigned to you"
                ]
            );

            // Step 9: Fetch updated complaint
            const [updatedComplaint] = await connection.execute(
                "SELECT * FROM complaints WHERE id = ?",
                [complaintId]
            );

            // Step 10: Commit transaction
            await connection.commit();
            transactionStarted = false;

            // Step 11: Send successful response
            return res.status(200).json({
                success: true,
                message: "Worker assigned successfully",
                assignedWorker: worker[0],
                complaint: updatedComplaint[0]
            });

        } catch (error) {

            // Rollback if transaction is still active
            if (connection && transactionStarted) {
                try {
                    await connection.rollback();
                    transactionStarted = false;
                } catch (rollbackError) {
                    console.error("Rollback error:", rollbackError);
                }
            }

            next(error);

        } finally {

            // Release database connection
            if (connection) {
                connection.release();
            }

        }

    }
);


 
// PUT - Update complaint progress (Worker only)

router.put(
    "/:id/status",
    authorizeRole("worker"),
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


            // Step 3: Get requested status from request body

            const { status } = req.body || {};


            // Step 4: Validate requested status

            const validStatuses = ["In Progress", "Work Completed"];

            if (!validStatuses.includes(status)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid status. Workers can only select In Progress or Work Completed."
                });

            }


            // Step 5: Get existing complaint

            const [existingComplaint] = await db.execute(
                `SELECT id, user_id, assigned_to, status
                 FROM complaints
                 WHERE id = ?`,
                [complaintId]
            );


            if (existingComplaint.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Complaint not found"
                });

            }


            // Step 6: Check whether complaint belongs to logged-in worker

            if (
                Number(existingComplaint[0].assigned_to) !==
                Number(req.user.userId)
            ) {

                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to update this complaint."
                });

            }


            // Step 7: Determine next allowed status

            const currentStatus = existingComplaint[0].status;

            let nextStatus;

            if (currentStatus === "Pending") {

                nextStatus = "In Progress";

            }
            else if (currentStatus === "In Progress") {

                nextStatus = "Work Completed";

            }
            else {

                return res.status(400).json({
                    success: false,
                    message: "This complaint cannot be updated further by the worker."
                });

            }


            // Step 8: Validate status transition

            if (status !== nextStatus) {

                return res.status(400).json({
                    success: false,
                    message: `Invalid transition. The next allowed status is ${nextStatus}.`
                });

            }


            // Step 9: Get dedicated database connection

            const connection = await db.getConnection();

            try {

                // Step 10: Start transaction

                await connection.beginTransaction();


                // Step 11: Update complaint status

                const [result] = await connection.execute(
                    `UPDATE complaints
                     SET status = ?
                     WHERE id = ?
                     AND assigned_to = ?
                     AND status = ?`,
                    [
                        status,
                        complaintId,
                        req.user.userId,
                        currentStatus
                    ]
                );


                // Step 12: Check whether update happened

                if (result.affectedRows === 0) {

                    await connection.rollback();

                    return res.status(409).json({
                        success: false,
                        message: "Complaint status changed or could not be updated. Please try again."
                    });

                }


                // Step 13: Insert status change into history table

                const historySql = `
                    INSERT INTO complaint_status_history
                    (complaint_id, old_status, new_status, changed_by, comment)
                    VALUES (?, ?, ?, ?, ?)
                `;

                const historyValues = [
                    complaintId,
                    currentStatus,
                    status,
                    req.user.userId,
                    "Worker updated complaint progress."
                ];

                await connection.execute(historySql, historyValues);

                //14 : Create notifications for student when worker starts work

                if(status === "In Progress")
                {
                    const studentId = existingComplaint[0].user_id;

                    const notificationSql = `
                    INSERT INTO notifications
                    (user_id, complaint_id, message)
                    VALUES(?, ?, ?)
                    `;
                    const notificationValues = [
                     studentId,
                      complaintId,
                     "The worker has started working on your complaint."
                      ];

                    await connection.execute(notificationSql, notificationValues);

                    

                }

                // Create notification when worker completes the work

if (status === "Work Completed") {

    const studentId = existingComplaint[0].user_id;

    const notificationSql = `
        INSERT INTO notifications
        (user_id, complaint_id, message)
        VALUES (?, ?, ?)
    `;

    const notificationValues = [
        studentId,
        complaintId,
        "The worker has completed the work on your complaint. It is now awaiting authority review."
    ];

    await connection.execute(notificationSql, notificationValues);
}


                // Step 14: Fetch updated complaint

                const [updatedComplaint] = await connection.execute(
                    "SELECT * FROM complaints WHERE id = ?",
                    [complaintId]
                );


                // Step 15: Commit transaction

                await connection.commit();


                // Step 16: Send response

                return res.status(200).json({
                    success: true,
                    message: "Complaint status updated successfully",
                    complaint: updatedComplaint[0]
                });


            }
            catch (error) {

                // Rollback if any transaction operation fails

                await connection.rollback();

                next(error);

            }
            finally {

                // Release connection back to pool

                connection.release();

            }

        }
        catch (error) {

            next(error);

        }

    }
);


// PUT - Review completed complaint (Authority only)

router.put(
    "/:id/review",
    authorizeRole("authority"),
    async (req, res, next) => {

        let connection;
        let transactionStarted = false;

        try {

            // Step 1: Get complaint ID from URL

            const complaintId = Number(req.params.id);


            // Step 2: Validate complaint ID

            if (!Number.isInteger(complaintId) || complaintId <= 0) {

                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid complaint ID."
                });

            }


            // Step 3: Get decision and review comment

            const { decision, reviewComment } = req.body || {};


            // Step 4: Validate decision

            const validDecisions = ["Resolved", "In Progress"];

            if (!validDecisions.includes(decision)) {

                return res.status(400).json({
                    success: false,
                    message: "Invalid decision. Authority can select Resolved or In Progress."
                });

            }


            // Step 5: Validate review comment

            if (
                typeof reviewComment !== "string" ||
                reviewComment.trim() === ""
            ) {

                return res.status(400).json({
                    success: false,
                    message: "Please provide a review comment."
                });

            }


            // Step 6: Get dedicated database connection

            connection = await db.getConnection();


            // Step 7: Start transaction

            await connection.beginTransaction();
            transactionStarted = true;


            // Step 8: Fetch complaint and lock its row

            const [existingComplaint] = await connection.execute(
                `SELECT id, user_id, status
                 FROM complaints
                 WHERE id = ?
                 FOR UPDATE`,
                [complaintId]
            );


            // Step 9: Check whether complaint exists

            if (existingComplaint.length === 0) {

                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    success: false,
                    message: "Complaint not found."
                });

            }


            // Step 10: Check current complaint status

            const currentStatus = existingComplaint[0].status;

            if (currentStatus !== "Work Completed") {

                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: "Only completed complaints can be reviewed."
                });

            }


            // Step 11: Get logged-in authority ID

            const authorityId = req.user.userId;


            // Step 12: Update complaint review details

            const [result] = await connection.execute(
                `UPDATE complaints
                 SET status = ?,
                     review_comment = ?,
                     reviewed_by = ?,
                     reviewed_at = CURRENT_TIMESTAMP
                 WHERE id = ?
                 AND status = 'Work Completed'`,
                [
                    decision,
                    reviewComment.trim(),
                    authorityId,
                    complaintId
                ]
            );


            // Step 13: Check whether update happened

            if (result.affectedRows === 0) {

                await connection.rollback();
                transactionStarted = false;

                return res.status(409).json({
                    success: false,
                    message: "Complaint status changed or could not be reviewed. Please try again."
                });

            }


            // Step 14: Insert authority decision into history table

            const historySql = `
                INSERT INTO complaint_status_history
                (complaint_id, old_status, new_status, changed_by, comment)
                VALUES (?, ?, ?, ?, ?)
            `;

            const historyValues = [
                complaintId,
                currentStatus,
                decision,
                authorityId,
                reviewComment.trim()
            ];

            await connection.execute(historySql, historyValues);
            // Step 15: Create notification for student based on authority decision

const studentId = existingComplaint[0].user_id;

let notificationMessage;

if (decision === "Resolved") {

    notificationMessage = "Your complaint has been resolved successfully.";

}
else if (decision === "In Progress") {

    notificationMessage = "Your complaint requires further work. The authority has sent it back for rework.";

}

// Prepare notification SQL
const notificationSql = `
    INSERT INTO notifications
    (user_id, complaint_id, message)
    VALUES (?, ?, ?)
`;

// Insert notification
await connection.execute(
    notificationSql,
    [studentId, complaintId, notificationMessage]
);


            // Step 15: Fetch updated complaint

            const [updatedComplaint] = await connection.execute(
                `SELECT *
                 FROM complaints
                 WHERE id = ?`,
                [complaintId]
            );


            // Step 16: Commit transaction

            await connection.commit();
            transactionStarted = false;


            // Step 17: Send response

            return res.status(200).json({
                success: true,
                message: "Complaint reviewed successfully.",
                complaint: updatedComplaint[0]
            });

        }
        catch (error) {

            // Rollback if transaction is still active

            if (connection && transactionStarted) {

                try {
                    await connection.rollback();
                }
                catch (rollbackError) {
                    next(rollbackError);
                    return;
                }

            }

            next(error);

        }
        finally {

            // Release database connection

            if (connection) {
                connection.release();
            }

        }

    }
);

       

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
