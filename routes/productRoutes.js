const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// GET all products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({})
      .populate("brand_id", "name")
      .populate("category", "name");
    res.json({ products });
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET a single product by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id)
      .populate("brand_id", "name")
      .populate("category", "name");
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ product });
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});

// POST a new product
router.post("/", async (req, res) => {
  try {
    const { name, brand_id, category, description, price, stock, isOnSale, salePrice, saleStartDate, saleEndDate } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : null;

    if (!name || !brand_id || !category || !price || !stock) {
      return res.status(400).json({ error: "Name, brand, category, price, and stock are required" });
    }

    const productData = {
      name,
      brand_id,
      category,
      description,
      image,
      price,
      stock,
      isOnSale: isOnSale || false,
    };

    if (isOnSale) {
      productData.salePrice = salePrice;
      productData.saleStartDate = saleStartDate;
      productData.saleEndDate = saleEndDate;
    }

    const newProduct = new Product(productData);
    await newProduct.save();
    res.status(201).json({ message: "Product created successfully", product: newProduct });
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});

// PUT to update a product
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, brand_id, category, description, price, stock, isOnSale, salePrice, saleStartDate, saleEndDate } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : req.body.image;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    product.name = name || product.name;
    product.brand_id = brand_id || product.brand_id;
    product.category = category || product.category;
    product.description = description || product.description;
    product.image = image || product.image;
    product.price = price || product.price;
    product.stock = stock || product.stock;
    product.isOnSale = isOnSale !== undefined ? isOnSale : product.isOnSale;

    if (isOnSale) {
      product.salePrice = salePrice;
      product.saleStartDate = saleStartDate;
      product.saleEndDate = saleEndDate;
    } else {
      product.salePrice = undefined;
      product.saleStartDate = undefined;
      product.saleEndDate = undefined;
    }

    await product.save();
    res.json({ message: "Product updated successfully", product });
  } catch (err) {
    console.error("Error updating product:", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});

// DELETE a product
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    await Product.deleteOne({ _id: id });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ error: "Internal server error", details: err.message });
  }
});

module.exports = router;