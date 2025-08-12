const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false }, // Reference to User
  items: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }], // Array of product references
  totalAmount: { type: Number, required: false },
  status: { type: String, default: "pending" },
});

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
