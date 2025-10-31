// backend/controllers/orderController.js

const Order = require("../models/Order");

// ===================================================================================
// ## Public Controller: Create Order
// (Your existing function, no changes needed here)
// ===================================================================================

exports.createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      totalPrice,
      customer,
      customerNotes,
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res
        .status(400)
        .json({ message: "No order items in the request." });
    }

    const nameParts = customer.name.split(" ");
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");

    const order = new Order({
      // user: req.user._id, // This needs a logged-in user
      items: orderItems,
      totalAmount: totalPrice,
      paymentMethod,
      customerNotes,
      shippingAddress: {
        firstName: firstName,
        lastName: lastName,
        address: shippingAddress.address,
        city: shippingAddress.city,
        state: shippingAddress.state,
        postalCode: shippingAddress.postalCode,
        country: shippingAddress.country,
        phone: shippingAddress.phone,
      },
    });

    const createdOrder = await order.save();
    res.status(201).json({
      message: "Order placed successfully",
      order: createdOrder,
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

// ===================================================================================
// ## Admin Controller: Get All Orders with Pagination & Filtering
// ✨ THIS IS THE CORRECTED FUNCTION ✨
// ===================================================================================

// @desc    Get all orders with filtering, sorting, and pagination
// @route   GET /api/admin/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
  try {
    // 1. Get query parameters from the frontend request
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const { search, status, sortBy, sortOrder } = req.query;

    // 2. Build the query object for Mongoose
    const query = {};

    if (status && status !== "all") {
      query.status = status;
    }

    if (search) {
      // Create a regex for case-insensitive search
      const searchRegex = new RegExp(search, "i");
      // Search by orderNumber or customer name (requires populating user)
      query.$or = [
        { orderNumber: searchRegex },
        // If you store customer name directly on the order, you can search it.
        // Otherwise, you would need a more complex aggregation pipeline to search populated user names.
        // For simplicity, we'll stick to orderNumber search for now.
      ];
    }

    // 3. Count the total number of documents that match the query
    const total = await Order.countDocuments(query);

    // 4. Find the orders, applying sort, skip, and limit for pagination
    const orders = await Order.find(query)
      .populate("user", "name email") // Get customer name and email
      .sort({ [sortBy || "createdAt"]: sortOrder === "asc" ? 1 : -1 })
      .limit(limit)
      .skip((page - 1) * limit);

    // 5. Send the complete response object that the frontend needs
    res.status(200).json({
      success: true,
      orders,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching all orders:", error);
    res.status(500).json({ message: "Server error while fetching orders." });
  }
};

// ===================================================================================
// ## Other Admin Controllers
// (Add your confirmPacking, dispatchOrder, etc., functions here)
// ===================================================================================

// exports.confirmPacking = async (req, res) => { ... };
// exports.dispatchOrder = async (req, res) => { ... };
