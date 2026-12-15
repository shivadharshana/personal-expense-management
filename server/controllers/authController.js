import jwt from "jsonwebtoken";
import { getJwtSecret } from "../middleware/authMiddleware.js";
import User from "../models/User.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 */
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword } = req.body || {};
    const errors = [];

    if (typeof name !== "string" || name.trim().length < 2) {
      errors.push("Full name must be at least 2 characters.");
    }

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      errors.push("Please enter a valid email address.");
    }

    if (typeof password !== "string" || password.length < 8) {
      errors.push("Password must be at least 8 characters.");
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      errors.push("Passwords do not match.");
    }

    if (errors.length > 0) {
      return res.status(400).json({
        status: "error",
        message: errors[0],
        errors,
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        status: "error",
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    return res.status(201).json({
      status: "ok",
      message: "Account created successfully. Please log in.",
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Authenticate user and set HTTP-only JWT cookie
 * @route   POST /api/auth/login
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (!EMAIL_REGEX.test(normalizedEmail) || typeof password !== "string" || !password) {
      return res.status(400).json({
        status: "error",
        message: "Please provide a valid email and password.",
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        status: "error",
        message: "Invalid email or password.",
      });
    }

    const token = jwt.sign({ id: user._id }, getJwtSecret(), {
      expiresIn: "7d",
    });

    res.cookie("token", token, getCookieOptions());

    return res.status(200).json({
      status: "ok",
      message: "Login successful.",
      user: formatUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Clear authentication cookie
 * @route   POST /api/auth/logout
 */
export const logoutUser = (req, res) => {
  const { httpOnly, sameSite, secure, path } = getCookieOptions();
  res.clearCookie("token", { httpOnly, sameSite, secure, path });

  return res.status(200).json({
    status: "ok",
    message: "Logged out successfully.",
  });
};

/**
 * @desc    Get currently authenticated user from JWT cookie
 * @route   GET /api/auth/me
 */
export const getCurrentUser = (req, res) => {
  return res.status(200).json({
    status: "ok",
    user: formatUser(req.user),
  });
};
