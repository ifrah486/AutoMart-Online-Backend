const mongoose = require("mongoose");
const Product = require("./models/Product");
const Brand = require("./models/Brand");

// Connect to MongoDB
mongoose
  .connect("mongodb://127.0.0.1:27017/SNS_db", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => {
    console.error("MongoDB Error:", err);
    process.exit(1);
  });

const migrateProducts = async () => {
  try {
    // Find all products without a brand_id
    const productsWithoutBrand = await Product.find({ brand_id: { $exists: false } });
    console.log(`Found ${productsWithoutBrand.length} products without brand_id`);

    if (productsWithoutBrand.length === 0) {
      console.log("No products need migration");
      mongoose.connection.close();
      return;
    }

    // Find a default brand to assign (e.g., the first brand in the brands collection)
    const defaultBrand = await Brand.findOne({});
    if (!defaultBrand) {
      console.error("No brands found in the database. Please add at least one brand.");
      mongoose.connection.close();
      process.exit(1);
    }
    console.log("Default brand to assign:", defaultBrand);

    // Update each product
    for (const product of productsWithoutBrand) {
      product.brand_id = defaultBrand._id;
      await product.save();
      console.log(`Updated product ${product.name} with brand_id ${defaultBrand._id}`);
    }

    console.log("Migration completed successfully");
    mongoose.connection.close();
  } catch (err) {
    console.error("Migration failed:", err);
    mongoose.connection.close();
    process.exit(1);
  }
};

migrateProducts();