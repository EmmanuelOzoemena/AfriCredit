const helmet = require("helmet");
const cors = require("cors");
const env = require("../config/env");

const configureSecurityHeaders = () => {
  return helmet({
    contentSecurityPolicy: true,
    crossOriginEmbedderPolicy: true,
    dnsPrefetchControl: { allow: false },
    frameguard: { action: "deny" }, // Mitigate Clickjacking
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true }, // 1 Year HSTS
    referrerPolicy: { policy: "same-origin" },
  });
};

const configureCors = () => {
  const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
    : ["*"];

  return cors({
    origin: (origin, callback) => {
      // Allow requests with no origin
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
        return callback(null, true);
      } else {
        return callback(new Error("CORS policy error: Origin not allowed."));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
};

module.exports = { configureSecurityHeaders, configureCors };
