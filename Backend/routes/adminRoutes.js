const express = require("express");
const Product = require("../models/product");
const Order = require("../models/Order");
const User = require("../models/User"); // Optional (agar users schema hai)
const router = express.Router();

// ==========================
// 🔐 Hardcoded Admin Login
// ==========================
const ADMIN_EMAIL = "abfragrance01@gmail.com";
const ADMIN_PASSWORD = "ab123456";

router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    return res.json({
      success: true,
      message: "Admin login successful ✅",
      admin: {
        name: "Super Admin",
        email: ADMIN_EMAIL,
      },
    });
  }

  return res.status(401).json({
    success: false,
    message: "Invalid email or password ❌",
  });
});

// ==========================
// 📊 Admin Dashboard Stats
// ==========================
router.get("/dashboard", async (req, res) => {
  try {
    // Count totals
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();

    let totalCustomers = 0;
    try {
      totalCustomers = await User.countDocuments({ role: "user" });
    } catch {
      totalCustomers = 0; // If no User model
    }

    // Calculate total revenue
    const revenueResult = await Order.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
    ]);
    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // ✅ FIX: No populate (because 'user' is an embedded object)
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("orderNumber user totalAmount status createdAt");

    res.json({
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      recentOrders: recentOrders.map((order) => ({
        _id: order._id,
        orderId:
          order.orderNumber || order._id.toString().slice(-6).toUpperCase(),
        customerName: order.user?.name || "Unknown Customer",
        status: order.status || "pending",
        total: order.totalAmount || 0,
        createdAt: order.createdAt,
      })),
    });
  } catch (error) {
    console.error("❌ Dashboard Error:", error);
    res.status(500).json({ message: error.message });
  }
});

// ==========================
// 📈 Admin Analytics (optional)
// ==========================
router.get("/analytics", async (req, res) => {
  try {
    res.json({
      salesData: [],
      userGrowth: [],
      popularProducts: [],
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
