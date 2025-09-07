import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    type: { type: String, enum: ["percent", "amount"], required: true },
    value: { type: Number, required: true },
    active: { type: Boolean, default: true },
    minSubtotal: { type: Number, default: 0 },
    maxRedemptions: { type: Number, default: 0 },
    redeemedCount: { type: Number, default: 0 },
    startsAt: { type: Date },
    endsAt: { type: Date },
  },
  { timestamps: true }
);

const couponModel = mongoose.model("Coupon", couponSchema);

export default couponModel;
