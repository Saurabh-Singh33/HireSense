import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AUTH_COOKIE_NAME } from "../utils/authCookie.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({
      status: "error",
      message: "Authentication is required."
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        status: "error",
        message: "Your session is invalid or has expired. Please sign in again."
      });
    }
    throw error;
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({
      status: "error",
      message: "Your session is no longer valid. Please sign in again."
    });
  }

  req.user = user;
  return next();
});
