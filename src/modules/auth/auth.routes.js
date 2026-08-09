const express = require("express");
const validate = require("../../middlewares/validate");
const { authRateLimiter } = require("../../middlewares/rateLimiter");
const {
  sendOtpSchema,
  verifyOtpSchema,
  registerSchema,
  loginSchema,
} = require("./auth.validation");
const { sendOtp, verifyOtp, register, login } = require("./auth.controller");

const router = express.Router();

router.post("/send-otp", authRateLimiter, validate(sendOtpSchema), sendOtp);
router.post(
  "/verify-otp",
  authRateLimiter,
  validate(verifyOtpSchema),
  verifyOtp,
);
router.post("/register", authRateLimiter, validate(registerSchema), register);
router.post("/login", authRateLimiter, validate(loginSchema), login);

module.exports = router;
