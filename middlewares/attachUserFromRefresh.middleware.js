// Reads refresh token cookie for /auth/refresh route only.
import { verifyRefresh } from "../utils/jwt.middleware.js";
import { AppError } from "../utils/error.middleware.js";

const attachUserFromRefresh = (req, res, next) => {
  try {
    const token = req.cookies["refresh_token"];
    if (!token) throw new AppError(401, "No refresh token");
    const payload = verifyRefresh(token);
    req.refreshUser = {
      id: payload.sub,
      role: payload.role,
      tokenId: payload.tid,
    };
    next();
    return res.send("Successfully refreshed!");
  } catch (err) {
    next(new AppError(401, "Invalid or expired refresh token"));
  }
};

export default attachUserFromRefresh;
