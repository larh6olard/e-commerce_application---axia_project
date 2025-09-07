import express from "express";
import { createReview, listReviews } from "../controllers/review.controller.js";
import { auth } from "../middlewares/auth.middleware.js";

const route = express.Router();

route.post("/reviews", auth, createReview);
route.get("/products/:productId/reviews", listReviews);

export default route;
