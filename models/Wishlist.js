const mongoose = require("mongoose");

const WishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: false },
  products: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" , required: false}],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Wishlist", WishlistSchema);
