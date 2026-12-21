import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import { initSocket } from "./socket.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env regardless of working directory
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

// Health-check route that verifies live database connectivity
app.get("/api/health", async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      return res.status(503).json({
        status: "error",
        server: "running",
        database: "disconnected",
        realtime: "ready",
        message: "Database connection is not active.",
      });
    }

    await mongoose.connection.db.admin().ping();

    return res.status(200).json({
      status: "ok",
      server: "running",
      database: "connected",
      realtime: "ready",
      dbName: mongoose.connection.name,
    });
  } catch (error) {
    return next(error);
  }
});

// Return a clear 503 error if MongoDB is disconnected before hitting DB-backed routes
const ensureDatabaseConnected = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      status: "error",
      message: "Database is temporarily unavailable. Please try again shortly.",
    });
  }
  return next();
};

// Auth & Transaction API routes
app.use("/api/auth", ensureDatabaseConnected, authRoutes);
app.use("/api/transactions", ensureDatabaseConnected, transactionRoutes);

// 404 handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      status: "error",
      message: "Invalid JSON payload.",
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      status: "error",
      message: messages[0] || "Validation failed.",
      errors: messages,
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      status: "error",
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      status: "error",
      message: "A record with this value already exists.",
    });
  }

  if (
    err.name === "MongoServerSelectionError" ||
    err.name === "MongoNetworkError" ||
    err.name === "MongooseServerSelectionError"
  ) {
    return res.status(503).json({
      status: "error",
      message: "Database connection error. Please try again shortly.",
    });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    status: "error",
    message: err.message || "Internal server error",
  });
});

const httpServer = http.createServer(app);
initSocket(httpServer);

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error(`Database connection failed: ${error.message}`);
  }

  httpServer.listen(PORT, () => {
    console.log(`Express + Socket.IO server running on http://localhost:${PORT}`);
  });
};

startServer();
