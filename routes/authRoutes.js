const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
require("dotenv").config(); // Load .env variables

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { username, email, password, role } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({ username, email, password: hashedPassword, role: role || "user" });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Login Route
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
      return res.status(400).json({ message: "User not found" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || "secretKey", { expiresIn: "1h" });

    // Log for debugging
    console.log("User Role:", user.role);
    console.log("DASHBOARD_URL from .env:", process.env.DASHBOARD_URL);

    // Determine redirect URL based on role
    let redirectUrl;
    if (user.role === "admin" || user.role === "customer") {
      redirectUrl = process.env.DASHBOARD_URL || "http://localhost:3300"; // Fallback if DASHBOARD_URL is not set
    } else if (user.role === "user") {
      redirectUrl = "/"; // Home index page
    } else {
      redirectUrl = "/"; // Default redirect for any other role
    }

    console.log("Computed Redirect URL:", redirectUrl);

    res.json({ 
      message: "Login successful", 
      token, 
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
      redirectUrl // Add redirect URL to the response
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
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