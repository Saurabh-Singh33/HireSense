import { toPublicUser, updateUserProfile } from "../services/authService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function getProfile(req, res) {
  res.status(200).json({
    status: "success",
    data: { user: toPublicUser(req.user) }
  });
}

export const patchProfile = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(req.user._id, req.body);
  if (!user) {
    return res.status(404).json({
      status: "error",
      message: "User profile was not found."
    });
  }

  return res.status(200).json({
    status: "success",
    data: { user: toPublicUser(user) }
  });
});

export function candidateDashboard(req, res) {
  res.status(200).json({
    status: "success",
    data: { role: req.user.role, access: "candidate" }
  });
}

export function recruiterDashboard(req, res) {
  res.status(200).json({
    status: "success",
    data: { role: req.user.role, access: "recruiter" }
  });
}
