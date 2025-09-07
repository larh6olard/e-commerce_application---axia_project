import express from "express";
import {
  checkout,
  listMyOrders,
  listAllOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { auth, requireRole } from "../middlewares/auth.middleware.js";

const route = express.Router();

route.post("/orders/checkout", auth, checkout);
route.get("/orders/me", auth, listMyOrders);
route.get("/orders", auth, requireRole("admin"), listAllOrders);
route.patch(
  "/orders/:id/status",
  auth,
  requireRole("admin"),
  updateOrderStatus
);

export default route;
