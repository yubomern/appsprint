// server/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    // Check for access token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

            // Attach user to the request object
            req.user = await User.findById(decoded.id).select('-password -refreshTokens'); // Exclude sensitive fields
            next();
        } catch (error) {
            console.error('Access token verification failed:', error);
            res.status(401).json({ message: 'Not authorized, access token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no access token' });
    }
};

module.exports = { protect };