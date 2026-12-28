import bcrypt from "bcryptjs";
import User from "../models/User.js";

const SALT_ROUNDS = 12;

export function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

export async function registerUser({ name, email, password, role }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    const error = new Error("An account with this email already exists.");
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    return await User.create({ name, email, password: passwordHash, role });
  } catch (error) {
    if (error.code === 11000) {
      const conflict = new Error("An account with this email already exists.");
      conflict.statusCode = 409;
      throw conflict;
    }
    throw error;
  }
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    const error = new Error("Invalid email or password.");
    error.statusCode = 401;
    throw error;
  }

  return user;
}

export async function updateUserProfile(userId, { name }) {
  return User.findByIdAndUpdate(
    userId,
    { $set: { name } },
    { returnDocument: "after", runValidators: true }
  );
}
