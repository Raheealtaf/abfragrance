const express = require("express");
const Order = require("../models/Order");
const Product = require("../models/product");
const sendEmail = require("../sendEmail"); // Import the utility
// const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

// 🚨 Helper function to generate the required order number
const generateOrderId = async () => {
  const count = await Order.countDocuments();
  return `ORD-${1000 + count + 1}`;
};

// ----------------------------------------------------------------------
// CUSTOMER ROUTES
// ----------------------------------------------------------------------

// @desc    CREATE ORDER (Customer places order)
// @route   POST /api/orders
router.post("/", async (req, res) => {
  try {
    const {
      user,
      orderItems,
      totalPrice,
      paymentMethod,
      shippingAddress,
      billingAddress,
      customerNotes,
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No items in the order." });
    }

    const orderNumber = await generateOrderId(); // Stock validation logic

    for (let item of orderItems) {
      const product = await Product.findById(item.product || item._id);
      if (!product || product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product ID: ${item.product}`,
        });
      }
    }

    const order = new Order({
      user,
      orderNumber,
      items: orderItems.map((item) => ({
        product: item.product || item.id,
        quantity: item.quantity,
        price: item.price,
        name: item.name,
        image: item.image,
      })),
      totalAmount: totalPrice,
      paymentMethod,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      customerNotes,
    });

    const savedOrder = await order.save(); // Update product stock (decrement)

    for (let item of orderItems) {
      await Product.findByIdAndUpdate(item.product || item.id, {
        $inc: { stock: -item.quantity },
      });
    }

    const populatedOrder = await Order.findById(savedOrder._id)
      .populate("user", "name email")
      .populate("items.product", "name images");

    try {
      const customerHtml = `
  <h1 style="color:#222; font-family: 'Jost', sans-serif;">Your Order Has Been Placed Successfully!</h1>
  <p style="font-size:16px; color:#555;">Hello ${order.user.name},</p>
  <p style="font-size:15px; color:#555;">
    Great news! Your order <strong>#${order.orderNumber}</strong> has been successfully placed and is now being processed.
  </p>
  <p style="font-size:15px; color:#555;">
    We’ll send you another update once your package is on its way. You can also view your order details anytime by logging into your account.
  </p>
  <p style="font-size:15px; color:#555;">
    Thank you for choosing <strong>ABFragrance</strong> — where every scent tells a story.
  </p>
  <p style="margin-top:20px; font-size:14px; color:#888;">
    With appreciation,<br/>
    <strong>The ABFragrance Team</strong>
  </p>
`;

      await sendEmail({
        to: order.user.email,
        subject: `Your ABFragrance Order #${order.orderNumber} Has Been Placed!`,
        html: customerHtml,
      });

      // Send a notification email to the admin
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `🛒 New Order Placed — #${order.orderNumber}`,
        html: `
    <h2 style="color:#222; font-family: 'Jost', sans-serif;">New Order Received</h2>
    <p style="font-size:15px; color:#555;">
      A new order <strong>#${
        order.orderNumber
      }</strong> has just been placed by <strong>${order.user.name}</strong>.
    </p>
    <p style="font-size:15px; color:#555;">
      <strong>Total Amount:</strong> Rs-${
        order.totalAmount?.toLocaleString() || "0.00"
      }<br/>
      <strong>Items:</strong> ${order.items?.length || 0}
    </p>
    <p style="font-size:15px; color:#555;">
      Please review the order details in your admin dashboard.
    </p>
    <p style="margin-top:20px; font-size:14px; color:#888;">
      — ABFragrance System Notification
    </p>
  `,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Do not fail the entire request if only the email fails.
      // The order was still dispatched successfully.
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: populatedOrder,
    });
  } catch (error) {
    console.error("Order creation error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ----------------------------------------------------------------------
// ADMIN/STAFF ROUTES
// ----------------------------------------------------------------------

// @desc    Get all orders (Admin Panel List)
// @route   GET /api/orders
// @access  Private/Admin (Implied)
router.get("/", async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (search) {
      filter.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "shippingAddress.firstName": { $regex: search, $options: "i" } },
        { "shippingAddress.lastName": { $regex: search, $options: "i" } },
      ];
    }

    const orders = await Order.find(filter)
      .populate("user", "name email phone")
      .populate("items.product", "name images price")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);

    res.json({
      success: true,
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

//dispatch
router.post("/dispatch/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    // ✨ POPULATE USER'S NAME AND EMAIL
    const order = await Order.findById(orderId).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // You can add a check to prevent re-dispatching
    if (order.status === "shipped") {
      return res
        .status(400)
        .json({ message: "Order has already been shipped." });
    }

    order.status = "shipped";
    await order.save();

    // ✨ --- START: SEND EMAIL LOGIC ---
    try {
      const customerHtml = `
        <h1>Your Order has Shipped!</h1>
        <p>Hello ${order.user.name},</p>
        <p>Great news! Your order #${order.orderNumber} has been shipped and is on its way to you.</p>
        <p>You can view your order details in your account.</p>
        <p>Thank you for shopping with abfragrance!</p>
      `;

      // Send email to the customer
      await sendEmail({
        to: order.user.email,
        subject: `Your abfragrance Order #${order.orderNumber} Has Shipped!`,
        html: customerHtml,
      });

      // Send a notification email to the admin
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `Order Dispatched: #${order.orderNumber}`,
        html: `<p>Order #${order.orderNumber} for customer ${order.user.name} has been successfully dispatched.</p>`,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Do not fail the entire request if only the email fails.
      // The order was still dispatched successfully.
    }
    // ✨ --- END: SEND EMAIL LOGIC ---

    res.json({ message: "Order dispatched successfully", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// routes/orderRoutes.js (Add this after the POST route and before Admin Routes)

// @desc    GET orders for the authenticated user
// @route   GET /api/orders/myorders
// @access  Private (Requires authentication middleware)
router.get(
  "/myorders",
  /* protect, */ async (req, res) => {
    try {
      // ⚠️ NOTE: When you implement auth, use req.user._id
      const userId = req.user ? req.user._id : req.query.userId; // Placeholder for now

      if (!userId) {
        return res
          .status(401)
          .json({ message: "Not authorized, user ID required." });
      }

      const orders = await Order.find({ user: userId })
        .populate("items.product", "name images") // Populate product details
        .sort({ createdAt: -1 }); // Show newest first

      res.json({ success: true, orders });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);

// @desc    GET single order by ID (for customer viewing their own)
// @route   GET /api/orders/:id
// @access  Private (Requires authentication & ownership check)
router.get(
  "/:id",
  /* protect, */ async (req, res) => {
    try {
      const order = await Order.findById(req.params.id).populate(
        "items.product",
        "name images price"
      );

      if (!order) {
        return res
          .status(404)
          .json({ success: false, message: "Order not found" });
      }

      // ⚠️ CRITICAL: Implement an ownership check here once authentication is fully working
      // if (order.user.toString() !== req.user._id.toString()) {
      //     return res.status(403).json({ message: "Not authorized to view this order." });
      // }

      res.json({ success: true, order });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);
//detaols
router.get(
  "/getOrderDetails/:orderNumber",
  /* protect, */ async (req, res) => {
    try {
      const { orderNumber } = req.params;
      const order = await Order.findOne({ orderNumber });

      if (!order) {
        return res
          .status(404)
          .json({ success: false, message: "Order not found" });
      }

      res.json({ success: true, order });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
);
router.post("/orderDeliverd/:id", async (req, res) => {
  try {
    const orderId = req.params.id;
    // ✨ POPULATE USER'S NAME AND EMAIL
    const order = await Order.findById(orderId).populate("user", "name email");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // You can add a check to prevent re-dispatching
    if (order.status === "delivered") {
      return res
        .status(400)
        .json({ message: "Order has already been Deliverd." });
    }

    order.status = "delivered";
    order.paymentStatus = "paid";
    await order.save();

    // ✨ --- START: SEND EMAIL LOGIC ---
    try {
      const customerHtml = `
        <h1>Your Order has Delivered!</h1>
        <p>Hello ${order.user.name},</p>
        <p>Great news! Your order #${order.orderNumber} has been Delivered and is on its way to you.</p>
        <p>You can view your order details in your account.</p>
        <p>Thank you for shopping with abfragrance!</p>
      `;

      // Send email to the customer
      await sendEmail({
        to: order.user.email,
        subject: `Your abfragrance Order #${order.orderNumber} Has Delivered!`,
        html: customerHtml,
      });

      // Send a notification email to the admin
      await sendEmail({
        to: process.env.ADMIN_EMAIL,
        subject: `Order Delivered: #${order.orderNumber}`,
        html: `<p>Order #${order.orderNumber} for customer ${order.user.name} has been successfully Delivered.</p>`,
      });
    } catch (emailError) {
      console.error("Email sending failed:", emailError);
      // Do not fail the entire request if only the email fails.
      // The order was still dispatched successfully.
    }
    // ✨ --- END: SEND EMAIL LOGIC ---

    res.json({ message: "Order Delivered successfully", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ----------------------------------------------------------------------
// NOTE: All other admin routes (GET /:id, PATCH, DELETE) should follow here
// ----------------------------------------------------------------------

module.exports = router;
