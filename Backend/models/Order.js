// models/Order.js
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    // user: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: "User",
    //   required: false, // User is correctly set to optional for guest checkout
    // },
    user: {
      name: String,
      email: String,
      phone: String,
    },
    orderNumber: {
      type: String,
      unique: true,
      required: true, // This is fine, as the route now provides it
    },
    items: [
      // Matches the backend's 'items' key
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true,
        },
        name: String,
        image: String,
      },
    ],
    totalAmount: {
      // Matches the backend's 'totalAmount' key
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentMethod: {
      type: String,
      enum: ["card", "cash", "paypal", "bank"],
      required: true,
    },
    shippingAddress: {
      firstName: String,
      lastName: String,
      address: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
      phone: String,
    },
    billingAddress: {
      firstName: String,
      lastName: String,
      address: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    customerNotes: String,
    adminNotes: String, // NEW FIELDS FOR PACKING CONFIRMATION

    isPacked: {
      type: Boolean,
      default: false,
    },
    packedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    packedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ----------------------------------------------------------------------------------
// ❌ REMOVED: The conflicting orderSchema.pre('save', ...) hook has been removed.
// The orderNumber is now generated in the route handler.
// ----------------------------------------------------------------------------------

module.exports = mongoose.model("Order", orderSchema);
