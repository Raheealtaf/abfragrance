// src/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const customerRoutes = require("./routes/customerRoute.js");
const analyticsRoutes = require("./routes/analyticsRoutes");
const orderRoutes = require("./routes/orderRoutes");
const contactRoute = require("./routes/contactRoute");
const adminRoutes = require("./routes/adminRoutes.js");
require("dotenv").config();

// ✅ CORS Configuration
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5175",
  "http://localhost:5174",
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`Not allowed by CORS from origin: ${origin}`));
    }
  },
  credentials: true,
};

const app = express();

// ✅ Middleware (order matters)
app.use(cors(corsOptions));

// ✨ FIX: Increase payload size limit for Base64 images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));



// ✅ Route Imports
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");

// ✅ Route Registration
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin/customers", customerRoutes);
app.use("/api/admin/analytics", analyticsRoutes);
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/admin/categories", require("./routes/categoryRoutes.js"));
app.use("/api/auth", authRoutes);
app.use("/api/contact", contactRoute);

app.use("/api/admin", adminRoutes);

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.log("❌ MongoDB connection error:", err));

// ✅ Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API URL: http://localhost:${PORT}`);
});
