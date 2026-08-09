const { z } = require("zod");

const sendOtpSchema = z.object({
  body: z.object({
    phone_number: z
      .string()
      .min(10, "Phone number must be at least 10 digits")
      .max(15, "Phone number is too long")
      .regex(/^\+?[0-9]+$/, "Invalid phone number format"),
  }),
});

const verifyOtpSchema = z.object({
  body: z.object({
    phone_number: z.string().min(10),
    otp_code: z.string().length(6, "OTP must be exactly 6 digits"),
  }),
});

const registerSchema = z.object({
  body: z.object({
    phone_number: z.string().min(10),
    password: z.string().min(8, "Password must be at least 8 characters long"),
  }),
});

const loginSchema = z.object({
  body: z.object({
    phone_number: z.string().min(10),
    password: z.string().min(1, "Password is required"),
  }),
});

module.exports = {
  sendOtpSchema,
  verifyOtpSchema,
  registerSchema,
  loginSchema,
};
