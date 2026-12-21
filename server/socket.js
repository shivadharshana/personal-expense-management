import jwt from "jsonwebtoken";
import { Server } from "socket.io";

import { getJwtSecret } from "./middleware/authMiddleware.js";
import User from "./models/User.js";

let ioInstance = null;

/**
 * Parse a raw Cookie header string into a key/value map without extra dependencies.
 */
const parseCookies = (cookieHeader = "") => {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== "string") {
    return cookies;
  }

  cookieHeader.split(";").forEach((pair) => {
    const separatorIndex = pair.indexOf("=");
    if (separatorIndex === -1) {
      return;
    }
    const key = pair.slice(0, separatorIndex).trim();
    const rawValue = pair.slice(separatorIndex + 1).trim();
    if (!key) {
      return;
    }
    try {
      cookies[key] = decodeURIComponent(rawValue);
    } catch {
      cookies[key] = rawValue;
    }
  });

  return cookies;
};

/**
 * Build the private room name for a specific authenticated user.
 */
export const getUserRoom = (userId) => `user:${String(userId)}`;

/**
 * Attach Socket.IO to the existing Express HTTP server with JWT cookie authentication
 * and user-specific room isolation.
 */
export const initSocket = (httpServer) => {
  const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigin,
      credentials: true,
      methods: ["GET", "POST"],
    },
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  // Authenticate every WebSocket handshake using the existing HTTP-only JWT cookie.
  io.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers?.cookie);
      const token = cookies.token;

      if (!token) {
        return next(new Error("Authentication required. Please log in."));
      }

      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findById(decoded.id).select("_id name email");

      if (!user) {
        return next(new Error("Session is invalid. Please log in again."));
      }

      socket.userId = user._id.toString();
      socket.user = {
        id: socket.userId,
        name: user.name,
        email: user.email,
      };

      return next();
    } catch (error) {
      if (
        error.name === "JsonWebTokenError" ||
        error.name === "TokenExpiredError"
      ) {
        return next(
          new Error("Invalid or expired session. Please log in again.")
        );
      }
      return next(new Error("Authentication failed."));
    }
  });

  io.on("connection", (socket) => {
    const userRoom = getUserRoom(socket.userId);
    socket.join(userRoom);

    if (process.env.NODE_ENV !== "production") {
      console.log(
        `Socket connected: ${socket.id} joined room ${userRoom}`
      );
    }

    socket.on("disconnect", (reason) => {
      if (process.env.NODE_ENV !== "production") {
        console.log(
          `Socket disconnected: ${socket.id} (${reason})`
        );
      }
    });
  });

  ioInstance = io;
  return io;
};

/**
 * Emit a transaction event strictly to the authenticated owner's room.
 * Private financial data is never broadcast globally.
 */
export const emitTransactionEvent = (userId, eventName, payload) => {
  if (!ioInstance || !userId) {
    return false;
  }

  ioInstance.to(getUserRoom(userId)).emit(eventName, payload);
  return true;
};

export const getIO = () => ioInstance;
