const express = require("express");

// Create a router
const router = express.Router();

//Define health-check route
router.get("/",(req,res)=>{
    res.status(200).json({
        success : true,
        messege : "Campus Care backend is running successfully!"
    });
});

//Export router
module.exports = router;