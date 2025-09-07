import mongoose from "mongoose";
import asyncHandler from "../utils/async.middleware.js";
import { AppError } from "../utils/error.middleware.js";
import cartModel from "../models/cart.model.js";
import orderModel from "../models/order.model.js";

const checkout = asyncHandler(async (req, res) => {
  // Atomic checkout: use MongoDB transaction so stock + order stay in sync
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const cart = await cartModel
      .findOne({ user: req.user.id })
      .populate("items.product")
      .session(session);
    if (!cart || !cart.items.length) throw new AppError(400, "Cart is empty");

    // Validate stock
    for (const it of cart.items) {
      if (it.qty > it.product.stock)
        throw new AppError(400, `Insufficient stock for ${it.product.title}`);
    }

    // Decrement stock
    for (const it of cart.items) {
      await Product.updateOne(
        { _id: it.product._id },
        { $inc: { stock: -it.qty } }
      ).session(session);
    }

    const order = await orderModel.create(
      [
        {
          user: req.user.id,
          items: cart.items.map((it) => ({
            product: it.product._id,
            title: it.product.title,
            price: it.priceAtAdd,
            qty: it.qty,
          })),
          subtotal: cart.subtotal,
          discount: cart.discount,
          total: cart.total,
          currency: "USD",
          payment: { provider: "mock", providerRef: crypto.randomUUID() },
          shippingAddress: req.body.shippingAddress || {},
        },
      ],
      { session }
    );

    // Clear cart
    cart.items = [];
    cart.coupon = undefined;
    cart.discount = 0;
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.type("application/json").status(201).json(order[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err; // handled by global error handler
  }
});

const listMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderModel
    .find({ user: req.user.id })
    .sort("-createdAt");
  res.type("application/json").status(200).json(orders);
});

const listAllOrders = asyncHandler(async (req, res) => {
  const orders = await orderModel
    .find({})
    .populate("user", "email name")
    .sort("-createdAt");
  res.type("application/json").status(200).json(orders);
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ["pending", "paid", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) throw new AppError(400, "Invalid status");

  const order = await orderModel.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!order) throw new AppError(404, "Order not found");
  res.type("application/json").status(200).json(order);
});

export { checkout, listMyOrders, listAllOrders, updateOrderStatus };
