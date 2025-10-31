const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Product = require("../models/product");
const Customer = require("../models/User"); // Using User model for customers

// ✨ 1. ADDED: The controller function for resetting revenue
// This function deletes all documents from the 'orders' collection in your database.
const resetTotalRevenue = async (req, res) => {
  try {
    await Order.deleteMany({}); // Deletes all orders

    res.status(200).json({
      success: true,
      message: "Total revenue and all order data have been successfully reset.",
    });
  } catch (error) {
    console.error("Error resetting revenue data:", error);
    res.status(500).json({
      success: false,
      message: "Server error while trying to reset revenue data.",
    });
  }
};

// GET analytics data
router.get("/", async (req, res) => {
  try {
    const { dateRange = "7d" } = req.query;
    const now = new Date();
    let startDate;

    switch (dateRange) {
      case "7d":
        startDate = new Date(new Date().setDate(now.getDate() - 7));
        break;
      case "30d":
        startDate = new Date(new Date().setDate(now.getDate() - 30));
        break;
      case "90d":
        startDate = new Date(new Date().setDate(now.getDate() - 90));
        break;
      case "1y":
        startDate = new Date(new Date().setFullYear(now.getFullYear() - 1));
        break;
      default:
        startDate = new Date(new Date().setDate(now.getDate() - 7));
    }

    const totalRevenueResult = await Order.aggregate([
      {
        $match: { paymentStatus: "paid", createdAt: { $gte: startDate } },
      },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const totalRevenue = totalRevenueResult[0]?.total || 0;

    const totalOrders = await Order.countDocuments({
      createdAt: { $gte: startDate },
    });

    // --- Category-wise sales breakdown ---
    const categoryDataAgg = await Order.aggregate([
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $group: {
          _id: "$productInfo.category",
          totalSales: {
            $sum: { $multiply: ["$items.quantity", "$items.price"] },
          },
          count: { $sum: "$items.quantity" },
        },
      },
      { $sort: { totalSales: -1 } },
    ]);

    // Optional: define colors dynamically or pick from a palette
    const colorPalette = [
      "#3b82f6", // blue
      "#8b5cf6", // purple
      "#10b981", // green
      "#f59e0b", // amber
      "#ef4444", // red
      "#6366f1", // indigo
      "#14b8a6", // teal
    ];

    const categoryData = categoryDataAgg.map((item, index) => ({
      name: item._id || "Others",
      value: item.totalSales,
      color: colorPalette[index % colorPalette.length],
    }));

    // --- Top-selling products ---
    const topProductsAgg = await Order.aggregate([
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $group: {
          _id: "$productInfo.name",
          sales: { $sum: "$items.quantity" },
          revenue: {
            $sum: { $multiply: ["$items.quantity", "$items.price"] },
          },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]);

    const topProducts = topProductsAgg.map((p) => ({
      name: p._id,
      sales: p.sales,
      revenue: p.revenue,
    }));

    const salesData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: "delivered",
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          totalSales: { $sum: "$totalAmount" },
          totalOrders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const metrics = [
      {
        label: "Total Revenue",
        value: `Rs.${totalRevenue.toLocaleString()}`,
        change: "+12%",
        trend: "up",
      },
      {
        label: "Orders",
        value: totalOrders.toString(),
        change: "+8%",
        trend: "up",
      },
      {
        label: "Avg. Order Value",
        value: `Rs.${avgOrderValue.toFixed(2)}`,
        change: "-2%",
        trend: "down",
      },
    ];

    const formattedSalesData = salesData.map((item) => {
      const dateObj = new Date(item._id);
      const dateLabel = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      return {
        date: dateLabel,
        sales: item.totalSales,
        orders: item.totalOrders,
        visitors: Math.floor(Math.random() * (600 - 300 + 1)) + 300, // mock visitors for now
      };
    });

    res.json({
      success: true,
      data: {
        metrics,
        dateRange,
        salesData: formattedSalesData,
        categoryData,
        topProducts,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching analytics:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// GET real-time dashboard stats
router.get("/dashboard", async (req, res) => {
  try {
    const [
      totalRevenueResult,
      totalOrders,
      totalProducts,
      totalCustomers,
      recentOrders,
    ] = await Promise.all([
      Order.aggregate([
        { $match: { status: "delivered" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Order.countDocuments(),
      Product.countDocuments(),
      Customer.countDocuments({ role: "customer" }),
      Order.find({})
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue: totalRevenueResult[0]?.total || 0,
        totalOrders,
        totalProducts,
        totalCustomers,
        recentOrders: recentOrders.map((order) => ({
          user: order.user,
          orderNumber: order.orderNumber,
          status: order.status,
        })),
      },
    });
  } catch (error) {
    console.error("❌ Error fetching dashboard stats:", error);
    res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ✨ 2. ADDED: New POST route that uses the controller function
router.post("/reset-revenue", resetTotalRevenue);

module.exports = router;
