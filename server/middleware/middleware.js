import jwt from 'jsonwebtoken';
import User from '../models/User.js'; // Ensure the correct path and file extension

const middleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ success: false, message: "Unauthorized, no token provided" });
        }

        const token = authHeader.split(' ')[1]; // Split by space to get the token

        if (!token) {
            return res.status(401).json({ success: false, message: "Unauthorized, no token provided" });
        }

        const decoded = jwt.verify(token, "secretkeyofnoteapp123@#"); // Verify the token
        if(!decoded || !decoded.id) // Ensure decoded has an id
        {
            return res.status(401).json({success:false,message:"Invalid or expired token"})
        }

        const user = await User.findById(decoded.id); // CORRECTED: Pass decoded.id directly

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }
        
        // Attach user info to req.user for subsequent middleware/routes
        req.user = { name: user.name, id: user._id }; 
        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        console.error("Authentication middleware error:", error); // Log the actual error
        // Differentiate between JWT errors and other errors
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: "Authentication failed. Please log in again." });
        }
        return res.status(500).json({ success: false, message: "Server error during authentication." });
    }
};

export default middleware;