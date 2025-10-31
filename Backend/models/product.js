// models/product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    // --- Basic Info ---
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    brand: {
      type: String,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
    },
    description: String,

    // --- Pricing & Category ---
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
    },
    tags: {
      type: [String],
      default: [],
    },

    // --- Perfume Specific Fields ---
    fragranceFamily: {
      type: String,
      enum: ["Floral", "Woody", "Oriental", "Fresh", "Aromatic"],
    },
    topNotes: String,
    middleNotes: String,
    baseNotes: String,
    gender: {
      type: String,
      enum: ["Unisex", "Men", "Women"],
    },
    concentration: {
      type: String,
      enum: ["Eau de Parfum", "Eau de Toilette", "Parfum", "Eau de Cologne"],
    },

    // --- Inventory & Images ---
    stock: {
      type: Number,
      required: true,
      default: 0,
    },
    image: {
      type: String, // main image (Base64)
      required: true,
    },
    images: {
      type: [String], // array of Base64 strings
      default: [],
    },

    // --- Additional Details ---
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviews: {
      type: Number,
      default: 0,
    },
    isNew: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Create index for better search performance
productSchema.index({ name: "text", category: "text", brand: "text" });

module.exports = mongoose.model("Product", productSchema);
