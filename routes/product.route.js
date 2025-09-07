import express from "express";
import { auth } from "../middlewares/auth.middleware.js";
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  removeProduct,
} from "../controllers/product.controller.js";
import { requireRole } from "../middlewares/auth.middleware.js";

const route = express.Router();

route.get("/products", listProducts);
route.get("/products/:id", getProduct);
route.post("/products", auth, requireRole("admin"), createProduct);
route.patch("/products/:id", auth, requireRole("admin"), updateProduct);
route.delete("/products/:id", auth, requireRole("admin"), removeProduct);

export default route;
