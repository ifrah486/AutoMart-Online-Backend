const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
require("dotenv").config(); // Load .env variables

const router = express.Router();

// **REGISTER USER**
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    // Validate input
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    user = new User({ fullName, email, password: hashedPassword, role: role || "user" });
    await user.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// **LOGIN USER**
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Generate JWT Token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "your_secret_key", { expiresIn: "1h" });

    // Log for debugging
    console.log('wth');
    console.log(user.role);

    // Determine redirect URL based on role
    let redirectUrl;
    if (user.role === "admin" || user.role === "customer") {
      redirectUrl = process.env.DASHBOARD_URL || "http://localhost:3300";
    } else if (user.role === "user") {
      redirectUrl = "/";
    } else {
      redirectUrl = "/";
    }
    console.log("Computed Redirect URL:", redirectUrl);

    res.json({ 
      message: "Login successful", 
      token, 
      user: { fullName: user.fullName, email: user.email, role: user.role },
      redirectUrl
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password"); // Exclude password from response
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;