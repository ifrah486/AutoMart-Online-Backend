const mongoose = require("mongoose");

const brandSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true, // Ensure brand names are unique
    trim: true, // Remove whitespace from the name
  },
});

module.exports = mongoose.model("Brand", brandSchema);