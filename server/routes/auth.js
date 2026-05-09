import express from 'express';
import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import middleware from '../middleware/middleware.js'; // Ensure correct path

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findOne({ email });
    if (user) {
      return res.status(409).json({ success: false, message: "User already exists with this email" }); // 409 Conflict
    }
    const hashPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashPassword });
    await newUser.save();
    return res.status(201).json({ success: true, message: "Account Created Successfully" }); // 201 Created
  } catch (error) {
    console.error("Error in user registration:", error); // Log the actual error
    return res.status(500).json({ success: false, message: "Error in creating account" });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid Credentials" });
    }

    const checkpassword = await bcrypt.compare(password, user.password);
    if (!checkpassword) {
      return res.status(401).json({ success: false, message: "Invalid Credentials" });
    }

    const token = jwt.sign({ id: user._id }, "secretkeyofnoteapp123@#", { expiresIn: "5h" });

    return res
      .status(200)
      .json({ success: true, token, user: { name: user.name, id: user._id }, message: "Login Successfully" }); // Return user ID too
  } catch (error) {
    console.error("Error in user login:", error); // Log the actual error
    return res.status(500).json({ success: false, message: "Server error during login" });
  }
});

router.get('/verify', middleware, async (req, res) => {
  // If middleware passes, req.user is populated
  return res.status(200).json({ success: true, user: req.user });
});

export default router;