//step 1 : Import Express
const express = require("express");

const cors = require("cors");

// Step 2: Create an Express application
const app = express();

// Step 3: Define the port number
const PORT = 5000;

// Enable CORS for frontend
app.use(cors({
    origin: [
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ]
}));
// Step 4: Middleware to read JSON data //(Biult in middleware)
app.use(express.json());

// Step 5: Custom middleware to log incoming requests  (Application middleware)
app.use((req, res, next)=>{
    console.log(`${req.method} ${req.url}`);
    next();
});



// Import health routes
const healthRoutes = require("./routes/healthRoutes");

// Import complaint routes
const complaintRoutes = require("./routes/complaintRoutes");

//Import errorHandler middleware
const errorHandler = require("./middleware/errorHandler"); 

const authRoutes = require('./routes/authRoutes');

const notificationRoutes = require("./routes/notificationRoutes");


// Connect health routes to the application (mounting a router)
app.use("/api/health",healthRoutes);

// Connect complaint routes to the application (mounting a router)
app.use("/api/complaints",complaintRoutes);

//register notification route
app.use("/api/notifications", notificationRoutes);

app.use('/api/auth', authRoutes);

//register the middleware
app.use(errorHandler);




// Step 8: Start the server
app.listen(PORT,()=>{
    console.log(`Campus Care server is running at http://localhost:${PORT}`);
});


