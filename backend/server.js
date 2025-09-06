//https://www.getcodeui.com/blogs/implement-full-stack-authentication-with-jwt-and-refresh-tokens-nodejs-react
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const cookieParser = require('cookie-parser'); // Import cookie-parser
const User = require('./models/User');
const { protect } = require('./middleware/authMiddleware'); // Import auth middleware
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL, // Allow requests from your React app
    credentials: true, // Allow sending cookies
}));
app.use(express.json());
app.use(cookieParser()); // Use cookie-parser middleware

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error(err));

// Helper function to generate tokens
const generateTokens = (id) => {
    const accessToken = jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY, // e.g., '15m'
    });
    const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY, // e.g., '7d'
    });
    return { accessToken, refreshToken };
};

// --- User Registration Route ---
app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;

    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        user = new User({ username, email, password });
        await user.save();

        const { accessToken, refreshToken } = generateTokens(user._id);

        // Store refresh token in database
        user.refreshTokens.push(refreshToken);
        await user.save();

        // Set refresh token as HTTP-only cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true, // Accessible only by web server
            secure: process.env.NODE_ENV === 'production', // Use secure in production
            sameSite: 'Lax', // or 'Strict'
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(201).json({
            message: 'User registered successfully',
            accessToken,
            user: { id: user._id, username: user.username, email: user.email },
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ message: 'Server error during registration.', error: error.message });
    }
});

// --- User Login Route ---
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const { accessToken, refreshToken } = generateTokens(user._id);

        // Add new refresh token to user's refreshTokens array
        user.refreshTokens.push(refreshToken);
        await user.save();

        // Set refresh token as HTTP-only cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'Lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        res.status(200).json({
            message: 'Logged in successfully',
            accessToken,
            user: { id: user._id, username: user.username, email: user.email },
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error during login.', error: error.message });
    }
});

// --- Refresh Token Route ---
app.post('/api/refresh-token', async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({ message: 'No refresh token provided' });
    }

    try {
        // Verify refresh token
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        // Find user by ID and check if refresh token exists in DB
        const user = await User.findById(decoded.id);
        if (!user || !user.refreshTokens.includes(refreshToken)) {
            // If token is not found or not associated with user, clear cookie and deny
            res.clearCookie('refreshToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' });
            return res.status(403).json({ message: 'Invalid refresh token. Please log in again.' });
        }

        // Generate new access token
        const newAccessToken = jwt.sign({ id: user._id }, process.env.JWT_ACCESS_SECRET, {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRY,
        });

        res.status(200).json({ accessToken: newAccessToken });

    } catch (error) {
        console.error('Refresh token error:', error);
        res.status(403).json({ message: 'Invalid or expired refresh token. Please log in again.' });
    }
});

// --- User Logout Route ---
app.post('/api/logout', async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(204).json({ message: 'No refresh token to clear' }); // No content
    }

    try {
        // Find user by refresh token and remove it from DB
        const user = await User.findOne({ refreshTokens: refreshToken });
        if (user) {
            user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
            await user.save();
        }

        // Clear the HTTP-only cookie
        res.clearCookie('refreshToken', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' });
        res.status(200).json({ message: 'Logged out successfully' });

    } catch (error) {
        console.error('Logout error:', error);
        res.status(500).json({ message: 'Server error during logout.', error: error.message });
    }
});

// --- Protected Route Example ---
app.get('/api/protected', protect, (req, res) => {
    res.status(200).json({
        message: `Welcome, ${req.user.username}! This is a protected resource.`,
        user: req.user,
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});