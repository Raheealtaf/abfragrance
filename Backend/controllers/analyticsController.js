import Order from "../models/Order.js";
import Product from "../models/product.js";
import User from "../models/User.js";
import Category from "../models/Category.js"; // optional if you store categories

// 📊 GET: Fetch full analytics data
export const getAnalytics = async (req, res) => {
  try {
    const { dateRange = "7d" } = req.query;
    const now = new Date();
    let startDate = new Date();

    switch (dateRange) {
      case "30d":
        startDate.setDate(now.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(now.getDate() - 90);
        break;
      case "1y":
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    // 🧾 Total revenue from delivered orders
    const totalRevenueAgg = await Order.aggregate([
      { $match: { status: "delivered", createdAt: { $gte: startDate } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);
    const totalRevenue = totalRevenueAgg[0]?.total || 0;

    // 🧮 Total orders
    const totalOrders = await Order.countDocuments({
      createdAt: { $gte: startDate },
    });

    // 💰 Average order value
    const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;

    // 📦 Category data (sales count per category)
    const categoryAgg = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.category",
          totalSales: { $sum: "$items.quantity" },
        },
      },
      { $sort: { totalSales: -1 } },
    ]);

    const categoryData = categoryAgg.map((c) => ({
      name: c._id || "Unknown",
      value: c.totalSales,
    }));

    // 🏆 Top products
    const topProducts = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productName",
          sales: { $sum: "$items.quantity" },
          revenue: { $sum: "$items.totalPrice" },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]).then((data) =>
      data.map((item) => ({
        name: item._id,
        sales: item.sales,
        revenue: item.revenue,
      }))
    );

    // 📈 Sales by day (for charts)
    const salesData = await Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%b %d", date: "$createdAt" } },
          sales: { $sum: "$totalAmount" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]).then((data) =>
      data.map((item) => ({
        date: item._id,
        sales: item.sales,
        orders: item.orders,
      }))
    );

    // ✅ Response matching frontend structure
    res.status(200).json({
      success: true,
      data: {
        metrics: [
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
            change: "+3%",
            trend: "up",
          },
        ],
        salesData,
        categoryData,
        topProducts,
      },
    });
  } catch (error) {
    console.error("❌ Analytics Error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch analytics data" });
  }
};

// ♻️ POST: Reset total revenue + orders
export const resetTotalRevenue = async (req, res) => {
  try {
    await Order.deleteMany({});

    res.status(200).json({
      success: true,
      message: "✅ Total revenue and all order data have been reset.",
    });
  } catch (error) {
    console.error("Error resetting revenue data:", error);
    res.status(500).json({
      success: false,
      message: "❌ Server error while resetting revenue data.",
    });
  }
};
