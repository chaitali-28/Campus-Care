//step 1 : Import Express
const express = require("express");

// Step 2: Create an Express application
const app = express();

// Step 3: Define the port number
const PORT = 5000;

// Step 4: Middleware to read JSON data
app.use(express.json());

// Step 5: Custom middleware to log incoming requests
app.use((req, res, next)=>{
    console.log(`${req.method} ${req.url}`);
    next();
});

// Step 6: Create the homepage route
app.get("/",(req, res)=>{
    res.send("Welcome to the Campus Care Backend");
});

// Step 7: Create a test API endpoint
app.get("/api/health",(req, res)=>{
    res.status(200).json({
        success: true,
        messege : "Campus Care backend is running successfully!"
    });
});


// Step 8: Start the server
app.listen(PORT,()=>{
    console.log(`Campus Care server is running at http://localhost:${PORT}`);
});
