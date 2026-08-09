const express = require("express");
const {
  configureSecurityHeaders,
  configureCors,
} = require("./middlewares/security");
const { globalRateLimiter } = require("./middlewares/rateLimiter");
const errorHandler = require("./middlewares/error");
const ApiError = require("./utils/ApiError");
const authRoutes = require("./modules/auth/auth.routes");

const app = express();

// Security Middlewares
app.use(configureSecurityHeaders());
app.use(configureCors());
app.use(express.json({ limit: "10kb" })); // Mitigate Large Payload Attacks
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Apply Rate Limiting to all routes
app.use("/api", globalRateLimiter);

// Health Check Endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "UP", timestamp: new Date().toISOString() });
});

// Mount routes
app.use("/api/v1/auth", authRoutes);

// Handling Unknown Route 404 Exceptions
app.use((req, res, next) => {
  next(new ApiError(404, "Requested endpoint resource not found"));
});

// Centralized Error Handling Mechanism
app.use(errorHandler);

module.exports = app;
