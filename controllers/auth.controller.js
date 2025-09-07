import asyncHandler from "../utils/async.middleware.js";
import { AppError } from "../utils/error.middleware.js";
import { signAccess, signRefresh } from "../utils/jwt.middleware.js";
import userModel from "../models/user.model.js";

const register = asyncHandler(async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name)
    throw new AppError(400, "email, password, name required");

  const exists = await User.findOne({ email });
  if (exists) throw new AppError(409, "Email already registered");

  const user = await userModel.create({ email, password, name });
  const access = signAccess({ sub: user._id.toString(), role: user.role });
  const refresh = signRefresh({
    sub: user._id.toString(),
    role: user.role,
    tid: crypto.randomUUID(),
  });

  res.cookie("refresh_token", refresh, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res
    .type("application/json")
    .status(201)
    .json({
      token: access,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) throw new AppError(401, "Invalid credentials");

  const ok = await user.comparePassword(password);
  if (!ok) throw new AppError(401, "Invalid credentials");

  const access = signAccess({ sub: user._id.toString(), role: user.role });
  const refresh = signRefresh({
    sub: user._id.toString(),
    role: user.role,
    tid: crypto.randomUUID(),
  });

  res.cookie("refresh_token", refresh, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.type("application/json").status(200).json({ token: access });
});

const refresh = asyncHandler(async (req, res) => {
  // req.refreshUser is populated by route‑specific middleware
  const { id, role } = req.refreshUser;
  const access = signAccess({ sub: id, role });
  res.type("application/json").status(200).json({ token: access });
});

const logout = asyncHandler(async (req, res) => {
  // Invalidate by clearing cookie (stateless JWT design)
  res.clearCookie("refresh_token");
  res.type("application/json").status(200).json({ ok: true });
});

export { register, login, refresh, logout };
