const express = require("express");
const router = express.Router();
const Customer = require("../models/User"); // Using User model for customers
const Order = require("../models/Order");

// GET all customers
router.get("/", async (req, res) => {
  try {
    const customers = await Customer.find({ role: "customer" })
      .select("-password")
      .sort({ createdAt: -1 });

    console.log("📦 Customers found:", customers.length);

    res.json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    console.error("❌ Error fetching customers:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// GET customer by ID
router.get("/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Get customer orders
    const orders = await Order.find({ customer: req.params.id })
      .sort({ createdAt: -1 })
      .limit(10);

    const customerData = {
      ...customer.toObject(),
      orders,
      totalOrders: await Order.countDocuments({ customer: req.params.id }),
      totalSpent: await Order.aggregate([
        { $match: { customer: customer._id, status: "delivered" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
    };

    res.json({
      success: true,
      data: customerData,
    });
  } catch (error) {
    console.error("❌ Error fetching customer:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// UPDATE customer
router.put("/:id", async (req, res) => {
  try {
    const { name, email, phone, status, address } = req.body;

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
        phone,
        status,
        ...(address && { address }),
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    res.json({
      success: true,
      data: customer,
      message: "Customer updated successfully",
    });
  } catch (error) {
    console.error("❌ Error updating customer:", error);
    res.status(400).json({
      success: false,
      message: "Invalid customer data",
      error: error.message,
    });
  }
});

// DELETE customer
router.delete("/:id", async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Also delete customer's orders (optional)
    await Order.deleteMany({ customer: req.params.id });

    res.json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("❌ Error deleting customer:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// GET customer statistics
router.get("/stats/summary", async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments({ role: "customer" });
    const activeCustomers = await Customer.countDocuments({
      role: "customer",
      status: "active",
    });

    const newCustomersThisMonth = await Customer.countDocuments({
      role: "customer",
      createdAt: {
        $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      },
    });

    const totalRevenue = await Order.aggregate([
      { $match: { status: "delivered" } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    res.json({
      success: true,
      data: {
        totalCustomers,
        activeCustomers,
        newCustomersThisMonth,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error("❌ Error fetching customer stats:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

// GET customer orders
router.get("/:id/orders", async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.params.id })
      .populate("products.product")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("❌ Error fetching customer orders:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

module.exports = router;
