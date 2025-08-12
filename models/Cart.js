const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: false },
      quantity: { type: Number, required: false, default: 1 },
      price: { type: Number, required: false },
    }
  ],
  totalPrice: { type: Number, required: false },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Cart", CartSchema);
