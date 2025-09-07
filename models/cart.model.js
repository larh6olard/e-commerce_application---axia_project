import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    qty: { type: Number, required: true, min: 1 },
    priceAtAdd: { type: Number, required: true },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      index: true,
    },
    items: [cartItemSchema],
    subtotal: { type: Number, default: 0 },
    coupon: { type: mongoose.Schema.Types.ObjectId, ref: "Coupon" },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Mongoose middleware: recalculate totals before save
cartSchema.pre("save", function (next) {
  const subtotal = this.items.reduce((s, it) => s + it.qty * it.priceAtAdd, 0);
  this.subtotal = subtotal;
  const discount = this.discount || 0; // already set by service when applying coupon
  this.total = Math.max(0, subtotal - discount);
  next();
});

const cartModel = mongoose.model("Cart", cartSchema);

export default cartModel;
