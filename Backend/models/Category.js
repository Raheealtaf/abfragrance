const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },
    description: String,
  },
  {
    timestamps: true,
  }
);

// Create index for better search performance
categorySchema.index({ name: "text", category: "text" });

module.exports = mongoose.model("Category", categorySchema);
