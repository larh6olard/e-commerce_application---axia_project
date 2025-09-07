import asyncHandler from "../utils/async.middleware.js";
import userModel from "../models/user.model.js";

const createUser = asyncHandler(async (req, res) => {
  const user = await userModel
    .findById(req.user.id)
    .select("-password")
    .populate("wishlist", "title price");
  res.type("application/json").status(200).json(user);
});

const updateUser = asyncHandler(async (req, res) => {
  const { name, addresses } = req.body;
  const user = await userModel
    .findByIdAndUpdate(req.user.id, { name, addresses }, { new: true })
    .select("-password");
  res.type("application/json").status(200).json(user);
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const user = await userModel.findById(req.user.id);
  const idx = user.wishlist.findIndex((id) => id.toString() === productId);
  if (idx >= 0) user.wishlist.splice(idx, 1);
  else user.wishlist.push(productId);
  await user.save();
  await user.populate("wishlist", "title price");
  res.type("application/json").status(200).json(user.wishlist);
});

export { createUser, updateUser, toggleWishlist };
