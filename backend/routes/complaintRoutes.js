
const express = require("express");

const router = express.Router();

const validateComplaint = require("../middleware/validateComplaint");
const db = require("../config/db");


// Temporary complaint data for learning CRUD

const complaints = [
    {
        id: 1,
        title: "Projector not working",
        category: "Electrical",
        location: "Block B, Room 204",
        description: "The classroom projector is not turning on",
        status: "Pending"
    },
    {
        id: 2,
        title: "Water cooler leakage",
        category: "Water",
        location: "Library Ground Floor",
        description: "Water is leaking from the cooler",
        status: "Resolved"
    }
];


// Router-level middleware
router.use((req , res , next )=>{
    console.log("Complaint router accessed");
    next();
});

// GET all complaints
router.get("/", async (req, res, next) => {
    try{
        const[rows] = await db.query("select* from complaints");
        return res.status(200).json({
            success : true,
            message : "All complaints fetched successfully",
            totalComplaints : rows.length,
            complaints : rows
        });
    }
    catch(error)
    {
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
                 (title, category, location, description)
                 VALUES(?, ?, ?, ?)`;
    
    // Step 3: Prepare values for placeholders             
    const values = [
        title.trim(),
        category.trim(),
        location.trim(),
        description.trim()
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
        status: "Pending"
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

router.put("/:id", validateComplaint, async (req, res, next) => {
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
        "SELECT id FROM complaints WHERE id = ?",
        [complaintId]
    );

    if(existingComplaint.length===0)
    {
        return res.status(404).json({
            success : false,
            message : "Complaint not found"
        });
    }

    // Step 5: Prepare UPDATE SQL query
    const sql = `UPDATE complaints
    SET
    title = ?,
    category = ?,
    location = ?,
    description = ?
    WHERE id = ?`;

    // Step 6: Prepare values for placeholders
    const values = [
        title.trim(),
        category.trim(),
        location.trim(),
        description.trim(),
        complaintId
    ];

    // Step 7: Execute UPDATE query
    const [result] = await db.execute(sql,values);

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
router.delete("/:id",(req, res)=>{

    const complaintId = Number(req.params.id);
    // Step 1: Get complaint ID from URL
    if(!Number.isInteger(complaintId) || complaintId<=0)
    {
        return res.status(400).json({
            success : false,
            message : "Pleasew provide a valid complaint ID"
        });
    }

    // Step 3: Find the position of the complaint
    const complaintIndex = complaints.findIndex(
        (item)=>item.id===complaintId
    );

    // Step 4: Check whether complaint exists
    if(complaintIndex===-1)
    {
        return res.status(404).json({
            success : true,
            message : "Complaint is not found"
        });
    }

    // Step 5: Remove the complaint from the array
    const deletedComplaint = complaints.splice(complaintIndex,1);

    // Step 6: Send confirmation response
    return res.status(200).json({
        success : true,
        message : "Complaint deleted successfully",
        complaint : deletedComplaint[0]
});
})

module.exports = router;
