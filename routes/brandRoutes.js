const express = require("express");
  const router = express.Router();
  const Brand = require("../models/Brand");

  // GET all brands
  router.get("/", async (req, res) => {
    try {
      const brands = await Brand.find({});
      console.log('Fetched brands:', brands); // Debug log
      res.json({ brands });
    } catch (err) {
      console.error("Error fetching brands:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET a single brand by ID
  router.get("/:id", async (req, res) => {
    try {
      const { id } = req.params;
      console.log('Fetching brand with ID:', id); // Debug log
      const brand = await Brand.findById(id);
      console.log('Found brand:', brand); // Debug log
      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }
      res.json({ brand });
    } catch (err) {
      console.error("Error fetching brand:", err);
      res.status(500).json({ error: "Internal server error", details: err.message });
    }
  });

  // POST a new brand
  router.post("/", async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Brand name is required" });
      }

      const existingBrand = await Brand.findOne({ name });
      if (existingBrand) {
        return res.status(400).json({ error: "Brand name already exists" });
      }

      const newBrand = new Brand({ name });
      await newBrand.save();
      res.status(201).json({ message: "Brand created successfully", brand: newBrand });
    } catch (err) {
      console.error("Error creating brand:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // PUT to update a brand
  router.put("/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { name } = req.body;

      if (!name) {
        return res.status(400).json({ error: "Brand name is required" });
      }

      const existingBrand = await Brand.findOne({ name, _id: { $ne: id } });
      if (existingBrand) {
        return res.status(400).json({ error: "Brand name already exists" });
      }

      const brand = await Brand.findById(id);
      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }

      brand.name = name;
      await brand.save();

      res.json({ message: "Brand updated successfully", brand });
    } catch (err) {
      console.error("Error updating brand:", err);
      res.status(500).json({ error: "Internal server error", details: err.message });
    }
  });

  // DELETE a brand
  router.delete("/:id", async (req, res) => {
    try {
      const { id } = req.params;

      const brand = await Brand.findById(id);
      if (!brand) {
        return res.status(404).json({ error: "Brand not found" });
      }

      await Brand.deleteOne({ _id: id });
      res.json({ message: "Brand deleted successfully" });
    } catch (err) {
      console.error("Error deleting brand:", err);
      res.status(500).json({ error: "Internal server error", details: err.message });
    }
  });

  module.exports = router;