import express from "express";
import { auth } from "../middlewares/auth.middleware.js";
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  applyCoupon,
  clearCart,
} from "../controllers/cart.controller.js";

const route = express.Router();

route.get("/cart", auth, getCart);
route.post("/cart/add", auth, addToCart);
route.post("/cart/update", auth, updateCartItem);
route.post("/cart/remove", auth, removeCartItem);
route.post("/cart/apply-coupon", auth, applyCoupon);
route.post("/cart/clear", auth, clearCart);

export default route;
