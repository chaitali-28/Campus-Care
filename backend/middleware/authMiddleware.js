

const jwt = require('jsonwebtoken');

// Authentication Middleware
const authenticateToken = (req, res, next) => {

    try {

        // 1. Get Authorization header
        const authHeader = req.headers.authorization;

        // 2. Check whether token exists
        if (!authHeader) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.'
            });
        }

        // 3. Extract token
        const parts = authHeader.split(' ');

        if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
            return res.status(401).json({
                success: false,
                message: 'Invalid authorization format.'
            });
        }

        const token = parts[1];

        // 4. Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // 5. Store user information
        req.user = decoded;

        // 6. Continue to next middleware or route
        next();

    } catch (error) {

        console.error('Authentication Error:', error.message);

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expired. Please login again.'
            });
        }

        return res.status(401).json({
            success: false,
            message: 'Invalid token. Please login again.'
        });
    }
};

// Export middleware
module.exports = authenticateToken;
