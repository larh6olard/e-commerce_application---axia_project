import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
);

// Mongoose middleware: keep product aggregates synced when reviews change
reviewSchema.post("save", async function () {
  const Review = this.constructor;
  const productModel = mongoose.model("Product");
  const stats = await Review.aggregate([
    { $match: { product: this.product } },
    {
      $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } },
    },
  ]);
  const { avg = 0, count = 0 } = stats[0] || {};
  await productModel.findByIdAndUpdate(this.product, {
    avgRating: avg,
    numReviews: count,
  });
});

const reviewModel = mongoose.model("Review", reviewSchema);

export default reviewModel;
