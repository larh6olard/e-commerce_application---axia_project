import express from "express";
import { auth } from "../middlewares/auth.middleware.js";
import {
  createUser,
  updateUser,
  toggleWishlist,
} from "../controllers/user.controller.js";

const route = express.Router();

route.get("/users/user", auth, createUser);
route.patch("/users/user", auth, updateUser);
route.post("/users/wishlist", auth, toggleWishlist);

export default route;
