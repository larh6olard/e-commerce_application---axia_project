import { AppError } from "../utils/error.middleware.js";
import { verifyAccess } from "../utils/jwt.middleware.js";

// Universal auth guard (route‑specific use)
const auth = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) throw new AppError(401, "Missing Authorization header");

    const payload = verifyAccess(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    next(new AppError(401, "Invalid or expired access token"));
  }
};

const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) return next(new AppError(401, "Unauthorized"));
    if (!roles.includes(req.user.role))
      return next(new AppError(403, "Forbidden"));
    next();
  };

export { requireRole, auth };
