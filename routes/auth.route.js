import express from "express";
import {
  register,
  login,
  refresh,
  logout,
} from "../controllers/auth.controller.js";
import { auth } from "../middlewares/auth.middleware.js";
import attachUserFromRefresh from "../middlewares/attachUserFromRefresh.middleware.js";

const route = express.Router();

route.post("/auth/register", register); // public
route.post("/auth/login", login); // public
route.post("/auth/refresh", attachUserFromRefresh, refresh); // route‑specific middleware reads cookie
route.post("/auth/logout", auth, logout);

export default route;
