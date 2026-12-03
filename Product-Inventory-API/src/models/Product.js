import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true
    },
    price: {
      type: Number,
      min: [0, "Price must be greater than or equal to zero"]
    },
    category: {
      type: String,
      trim: true
    },
    stock: {
      type: Number
    },
    availability: {
      type: String,
      enum: ["Available", "Out of Stock"],
      default: "Available"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
