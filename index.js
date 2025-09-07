import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import rateLimit from "express-rate-limit";

import contentTypeGuard from "./utils/contentType.middleware.js";
import { notFound, errorHandler } from "./utils/error.middleware.js";
import authRoute from "./routes/auth.route.js";
import cartRoute from "./routes/cart.route.js";
import categoryRoute from "./routes/category.route.js";
import orderRoute from "./routes/order.route.js";
import productRoute from "./routes/product.route.js";
import reviewRoute from "./routes/review.route.js";
import userRoute from "./routes/user.route.js";

const app = express();

app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin: (origin, cb) => cb(null, true), // adapt to your front-end origin list
    credentials: true,
  })
);
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 600 }));
app.use(morgan("dev"));
app.use(cookieParser());

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));

app.use(contentTypeGuard());

// All Routes
app.use(authRoute);
app.use(cartRoute);
app.use(categoryRoute);
app.use(orderRoute);
app.use(productRoute);
app.use(reviewRoute);
app.use(userRoute);

// 404 + Error Handling
app.use(notFound);
app.use(errorHandler);

const MONGO_URI = process.env.MONGO_URI;

mongoose.set("strictQuery", true);
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected with Mongoose!"))
  .catch((err) => console.error("❌ Connection error:", err.message));

mongoose.connection.on("connected", () => {
  console.log("✅ Mongoose server connected");
});
mongoose.connection.on("error", (err) => {
  console.log("❌ Mongoose connection error:", err);
});

// Listening port to the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server is running on port http://localhost:${PORT}`);
});
