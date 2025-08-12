const mongoose = require("mongoose");
const connectDB = require("../db");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Wishlist = require("../models/Wishlist");
const Review = require("../models/Review");
const Payment = require("../models/Payment");

const migrateData = async () => {
  await connectDB();

  try {
    // Log the database name to confirm the connection

    // Check if the products collection exists before migration
    const collections = await mongoose.connection.db.listCollections().toArray();
    const productsCollectionExists = collections.some((col) => col.name === "products");

    // Create indexes for all collections
    await Brand.createIndexes();

    await Category.createIndexes();

    await Product.createIndexes();

    await Order.createIndexes();

    await Cart.createIndexes();

    await Wishlist.createIndexes();

    await Review.createIndexes();

    await Payment.createIndexes();

    // Ensure brands and categories exist for products to reference
    let brand = await Brand.findOne({ name: "Hemes" });
    if (!brand) {
      brand = new Brand({ name: "Hemes" });
      await brand.save();
    } else {
    }

    let category = await Category.findOne({ name: "Brake Parts" });
    if (!category) {
      category = new Category({ name: "Brake Parts" });
      await category.save();
    } else {
    }

    // Drop the existing products collection
    try {
      await Product.collection.drop();
    } catch (dropError) {
      if (dropError.message.includes("ns not found")) {
      } else {
        throw dropError;
      }
    }

    // Create new products with sale fields
    const newProducts = [
      {
        name: "Brake Pad Set",
        brand_id: brand._id,
        category: category._id,
        description: "High-quality brake pads for improved stopping power.",
        image: "/uploads/brake-pad-set.png",
        price: 49.99,
        stock: 100,
        isOnSale: true,
        salePrice: 39.99,
        saleStartDate: new Date("2025-04-28"),
        saleEndDate: new Date("2025-05-05"),
        rating: 4.5,
        reviews: [],
        createdAt: new Date(),
      },
      {
        name: "Brake Rotor",
        brand_id: brand._id,
        category: category._id,
        description: "Durable brake rotor for enhanced braking performance.",
        image: "/uploads/brake-rotor.png",
        price: 89.99,
        stock: 50,
        isOnSale: false,
        salePrice: null,
        saleStartDate: null,
        saleEndDate: null,
        rating: 4.0,
        reviews: [],
        createdAt: new Date(),
      },
    ];

    try {
      const insertedProducts = await Product.insertMany(newProducts, { ordered: false });
    } catch (insertError) {
      console.error("Failed to insert products:", insertError);
      throw insertError;
    }

    // Verify the products collection exists after migration
    const collectionsAfter = await mongoose.connection.db.listCollections().toArray();
    const productsCollectionExistsAfter = collectionsAfter.some((col) => col.name === "products");
    if (!productsCollectionExistsAfter) {
      throw new Error("Products collection was not created!");
    }

    // Verify the products in the database
    const products = await Product.find({}).populate("brand_id", "name").populate("category", "name");
    if (products.length === 0) {
      throw new Error("No products found in the database after migration!");
    }
   
    process.exit();
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
};

migrateData();