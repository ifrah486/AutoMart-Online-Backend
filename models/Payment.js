const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: false },
  transactionId: { type: String, required: false },
  paymentMethod: { type: String, enum: ["credit_card", "paypal", "bank_transfer"], required: false },
  amount: { type: Number, required: false },
  status: { type: String, enum: ["success", "failed", "pending"], required: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Payment", PaymentSchema);
