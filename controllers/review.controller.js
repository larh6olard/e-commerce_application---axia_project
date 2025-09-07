import asyncHandler from "../utils/async.middleware.js";
import { AppError } from "../utils/error.middleware.js";
import reviewModel from "../models/review.model.js";

const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  if (!productId || !rating)
    throw new AppError(400, "productId and rating required");

  const exists = await reviewModel.findOne({
    product: productId,
    user: req.user.id,
  });
  if (exists) throw new AppError(409, "You already reviewed this product");

  const review = await reviewModel.create({
    product: productId,
    user: req.user.id,
    rating,
    comment,
  });
  res.type("application/json").status(201).json(review);
});

const listReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const reviews = await reviewModel
    .find({ product: productId })
    .populate("user", "name");
  res.type("application/json").status(200).json(reviews);
});

export { createReview, listReviews };
