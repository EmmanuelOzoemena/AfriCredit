const rateLimit = require("express-rate-limit");

const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    status: 429,
    error: "Too Many Requests",
    message: "Request threshold exceeded. Please try again after 15 minutes.",
  },
});

const authRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Strict limit: 10 failed auth attempts per hour
  message: {
    status: 429,
    error: "Security Limit Reached",
    message:
      "Too many authentication attempts. Account access temporarily throttled.",
  },
});

module.exports = { globalRateLimiter, authRateLimiter };
