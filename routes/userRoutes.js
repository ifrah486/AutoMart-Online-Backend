const express = require("express")
const User = require("../models/User")

const router = express.Router()

// GET all users
router.get("/", async (req, res) => {
    try {
      const users = await User.find().select("-password") // exclude password
      res.json(users)
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message })
    }
  })

module.exports = router
