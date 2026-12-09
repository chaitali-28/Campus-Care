
const express = require("express");

const router = express.Router();

const validateComplaint = require("../middleware/validateComplaint");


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
router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "All complaints fetched successfully",
        totalComplaints: complaints.length,
        complaints: complaints
    });
});

// GET a particular complaint

// GET a particular complaint using its ID

router.get("/:id", (req, res) => {

    // Step 1: Get ID from URL
    const complaintId = Number(req.params.id);

    // Step 2: Validate the ID
    if (!Number.isInteger(complaintId) || complaintId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid complaint ID"
        });
    }

    // Step 3: Find complaint in the array
    const complaint = complaints.find(
        (item) => item.id === complaintId
    );

    // Step 4: Check whether complaint exists
    if (!complaint) {
        return res.status(404).json({
            success: false,
            message: "Complaint not found"
        });
    }

    // Step 5: Send the individual complaint
    return res.status(200).json({
        success: true,
        message: "Complaint fetched successfully",
        complaint: complaint
    });

});


// POST - Create a new complaint

router.post("/", validateComplaint, (req, res) => {

    // Step 1: Get validated data from request body
    const { title, category, location, description } = req.body;

    // Step 2: Generate a new unique ID
    const newId = Math.max(
        0,
        ...complaints.map((complaint) => complaint.id)
    ) + 1;

    // Step 3: Create a new complaint object
    const newComplaint = {
        id: newId,
        title: title,
        category: category,
        location: location,
        description: description,
        status: "Pending"
    };

    // Step 4: Add the new complaint to the array
complaints.push(newComplaint);

// Debugging
console.log("New complaint added:", newComplaint);
console.log("Total complaints:", complaints.length);

    // Step 5: Send success response
    return res.status(201).json({
        success: true,
        message: "Complaint submitted successfully",
        complaint: newComplaint
    });

});




// PUT - Update an existing complaint

router.put("/:id", validateComplaint, (req, res) => {

    // Step 1: Get complaint ID from URL
    const complaintId = Number(req.params.id);

    // Step 2: Validate complaint ID
    if (!Number.isInteger(complaintId) || complaintId <= 0) {
        return res.status(400).json({
            success: false,
            message: "Please provide a valid complaint ID"
        });
    }

    // Step 3: Find the complaint's position in the array
    const complaintIndex = complaints.findIndex(
        (item) => item.id === complaintId
    );

    // Step 4: Check whether complaint exists
    if (complaintIndex === -1) {
        return res.status(404).json({
            success: false,
            message: "Complaint not found"
        });
    }

    // Step 5: Get updated information
    const { title, category, location, description } = req.body;

    // Step 6: Update the existing complaint
    complaints[complaintIndex] = {
        id: complaintId,
        title: title,
        category: category,
        location: location,
        description: description,
        status: complaints[complaintIndex].status
    };

    // Step 7: Send response
    return res.status(200).json({
        success: true,
        message: "Complaint updated successfully",
        complaint: complaints[complaintIndex]
    });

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
