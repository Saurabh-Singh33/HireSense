import { authenticateUser, registerUser, toPublicUser } from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AUTH_COOKIE_NAME, authCookieOptions } from "../utils/authCookie.js";
import { generateToken } from "../utils/generateToken.js";

function createSession(res, user) {
  res.cookie(AUTH_COOKIE_NAME, generateToken(user._id), authCookieOptions());
  return toPublicUser(user);
}

export const register = asyncHandler(async (req, res) => {
  const user = await registerUser(req.body);
  res.status(201).json({
    status: "success",
    data: { user: createSession(res, user) }
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await authenticateUser(req.body);
  res.status(200).json({
    status: "success",
    data: { user: createSession(res, user) }
  });
});

export function logout(_req, res) {
  const options = authCookieOptions();
  delete options.maxAge;
  res.clearCookie(AUTH_COOKIE_NAME, options);
  res.status(200).json({
    status: "success",
    message: "You have been signed out."
  });
}

export function currentUser(req, res) {
  res.status(200).json({
    status: "success",
    data: { user: toPublicUser(req.user) }
  });
}
