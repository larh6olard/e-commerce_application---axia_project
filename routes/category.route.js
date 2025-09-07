import express from "express";
import { auth, requireRole } from "../middlewares/auth.middleware.js";
import {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";

const route = express.Router();

route.get("/categories", listCategories);
route.post("/categories", auth, requireRole("admin"), createCategory);
route.patch("/categories/:id", auth, requireRole("admin"), updateCategory);
route.delete("/categories/:id", auth, requireRole("admin"), deleteCategory);

export default route;
