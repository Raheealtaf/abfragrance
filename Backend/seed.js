// scripts/seedProducts.js
const mongoose = require("mongoose");
// 🚨 IMPORTANT: Ensure this path is correct for your Mongoose model
const Product = require("./models/product");

require("dotenv").config();

const sampleProducts = [
  {
    name: "Airpods pro second generation | Bluetooth headphones | Active noise cancellation | Sound is Super | long life of Batteries",
    category: "Electronics",
    price: 1999,
    stock: 12,
    rating: 4,
    reviews: 23,
    images: [
      "/assets/earbuds/Wireless earbuds 2nd gen (1).webp",
      "/assets/earbuds/Wireless earbuds 2nd gen (2).webp",
      "/images/earbuds/earbuds3.webp",
      "/images/earbuds/earbuds4.webp",
    ],
    image: "/images/earbuds/earbuds2.webp",
    description:
      "Premium wireless earbuds with active noise cancellation and superior sound quality",
    longDescription: `
      <h3 class="text-xl font-bold text-gray-900 mb-4">Premium Sound Experience</h3>
      <p class="text-gray-700 leading-relaxed mb-6">Immerse yourself in crystal-clear audio with our premium wireless headphones...</p>
      `,
    reviewsList: [
      { user: "Ali", rating: 5, comment: "Amazing product!" },
      { user: "Sara", rating: 4, comment: "Good quality but a bit pricey." },
    ],
    brand: "AudioTech",
    model: "Buds Pro 2024",
    color: "White",
  },
  {
    name: "Smart Watch Series 55555",
    category: "Electronics",
    price: 499,
    stock: 8,
    rating: 5,
    reviews: 40,
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=500",
    ],
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    description:
      "Track your fitness and stay connected with this stylish smartwatch.",
    longDescription:
      "<p>Advanced smartwatch with comprehensive health monitoring features.</p>",
    reviewsList: [
      { user: "John", rating: 5, comment: "Love the features!" },
      { user: "Maya", rating: 4, comment: "Battery could be better." },
    ],
    brand: "TechWear",
    model: "Series 5 Pro",
    color: "Black",
  },
  {
    name: "Nike Running Shoes",
    category: "Fashion",
    price: 149,
    stock: 20,
    rating: 4,
    reviews: 15,
    images: [
      "https://images.unsplash.com/photo-1600180758895-18e6a0d69d9b?w=500",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    ],
    image: "https://images.unsplash.com/photo-1600180758895-18e6a0d69d9b?w=800",
    description:
      "Lightweight running shoes designed for performance and comfort.",
    longDescription:
      "<p>Professional running shoes with advanced cushioning technology.</p>",
    reviewsList: [
      { user: "Amir", rating: 5, comment: "Very comfortable!" },
      { user: "Zoya", rating: 4, comment: "Stylish but a bit narrow." },
    ],
    brand: "Nike",
    model: "Air Max 270",
    color: "Blue",
  },
];

/**
 * Connects to MongoDB, clears the Product collection, and inserts sample data.
 */
const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/ecommerce"
    );
    console.log("✅ Connected to MongoDB");

    // Clear existing products
    await Product.deleteMany({});

    // Insert sample products
    const result = await Product.insertMany(sampleProducts);
    console.log("🎉 Database seeded successfully!");
    // Get the count of inserte products
    const count = await Product.countDocuments();

    // Exit the process successfully
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding error:", error);
    // Exit the process with an error code
    process.exit(1);
  }
};

// Run the seed function if this file is executed directly (e.g., node scripts/seedProducts.js)
if (require.main === module) {
  seedDatabase();
}

// Export the seed function and data for use in other scripts (like a combined seeder)
module.exports = { sampleProducts, seedDatabase };
