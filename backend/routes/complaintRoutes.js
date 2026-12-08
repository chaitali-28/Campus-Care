
const express = require("express");

const router = express.Router();

const validateComplaint = require("../middleware/validateComplaint");

// Router-level middleware
router.use((req , res , next )=>{
    console.log("Complaint router accessed");
    next();
});

// GET all complaints
router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Complaint route is working",
        complaints: []
    });
});

// GET a particular complaint
router.get("/:id", (req, res) => {

    const complaintId = req.params.id;

    res.status(200).json({
        success: true,
        message: "Complaint details requested",
        complaintId: complaintId
    });
});

//post a new complaint
router.post("/",validateComplaint, (req,res)=>{
    const { title, category, location, description } = req.body;

    res.status(201).json({
        success : true,
        message : "Complaint submitted successfully",
        complaint : {
            title,
            category,
            location,
            description
        }
    });
});

module.exports = router;
