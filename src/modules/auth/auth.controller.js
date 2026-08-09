const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../config/database");
const env = require("../../config/env");
const ApiError = require("../../utils/ApiError");

// generate 6-digit OTP
const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// Send OTP
const sendOtp = async (req, res, next) => {
  try {
    const { phone_number } = req.body;

    // Check if user already exists
    const userExists = await db.query(
      "SELECT id FROM users WHERE phone_number = $1",
      [phone_number],
    );
    if (userExists.rows.length > 0) {
      throw new ApiError(
        400,
        "Phone number is already registered. Please login.",
      );
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // Expires in 10 minutes

    // Save OTP to database
    await db.query(
      `INSERT INTO otp_verifications (phone_number, otp_code, expires_at) 
       VALUES ($1, $2, $3)`,
      [phone_number, otp, expiresAt],
    );

    // In development mode, return the OTP code in response for testing
    res.status(200).json({
      status: "success",
      message: "OTP sent successfully",
      data: {
        phone_number,
        otp_code_dev_only: env.NODE_ENV === "development" ? otp : undefined,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP
const verifyOtp = async (req, res, next) => {
  try {
    const { phone_number, otp_code } = req.body;

    const result = await db.query(
      `SELECT * FROM otp_verifications 
       WHERE phone_number = $1 AND otp_code = $2 AND is_verified = false 
       ORDER BY created_at DESC LIMIT 1`,
      [phone_number, otp_code],
    );

    if (result.rows.length === 0) {
      throw new ApiError(400, "Invalid OTP or code has already been used.");
    }

    const otpRecord = result.rows[0];

    if (new Date() > new Date(otpRecord.expires_at)) {
      throw new ApiError(
        400,
        "OTP code has expired. Please request a new one.",
      );
    }

    // Mark OTP record as verified
    await db.query(
      "UPDATE otp_verifications SET is_verified = true WHERE id = $1",
      [otpRecord.id],
    );

    res.status(200).json({
      status: "success",
      message: "Phone number verified successfully.",
    });
  } catch (error) {
    next(error);
  }
};

//  Register Account (Final Step of Sign Up)
const register = async (req, res, next) => {
  try {
    const { phone_number, password } = req.body;

    // Verify phone was validated in Step 2
    const otpCheck = await db.query(
      `SELECT id FROM otp_verifications 
       WHERE phone_number = $1 AND is_verified = true 
       ORDER BY created_at DESC LIMIT 1`,
      [phone_number],
    );

    if (otpCheck.rows.length === 0) {
      throw new ApiError(400, "Phone number has not been verified via OTP.");
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user in DB
    const newUser = await db.query(
      `INSERT INTO users (phone_number, password_hash) 
       VALUES ($1, $2) RETURNING id, phone_number, role, created_at`,
      [phone_number, passwordHash],
    );

    const user = newUser.rows[0];

    // Generate JWT Token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.status(201).json({
      status: "success",
      message: "Account created successfully",
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Login
const login = async (req, res, next) => {
  try {
    const { phone_number, password } = req.body;

    const result = await db.query(
      "SELECT * FROM users WHERE phone_number = $1",
      [phone_number],
    );
    if (result.rows.length === 0) {
      throw new ApiError(401, "Invalid phone number or password");
    }

    const user = result.rows[0];

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw new ApiError(401, "Invalid phone number or password");
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );

    res.status(200).json({
      status: "success",
      message: "Logged in successfully",
      data: {
        user: {
          id: user.id,
          phone_number: user.phone_number,
          role: user.role,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
  register,
  login,
};
