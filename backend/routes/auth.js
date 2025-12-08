const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { reverseGeocode } = require("../utils/nominatim");
const { sendMail } = require("../config/mailer");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_key_change_me";

// Helper to generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Expiry time (10 minutes)
const getOTPExpiry = () => new Date(Date.now() + 10 * 60 * 1000);

/**
 * REGISTER AUTHORITY
 * POST /api/auth/register-authority
 */
router.post("/register-authority", async (req, res) => {
  try {
    const { name, phone, email, password, department, departmentLocation } = req.body;

    if (!name || !phone || !email || !password || !department) {
      return res.status(400).json({ message: "Name, phone, email, password, and department are required." });
    }

    // Normalize inputs
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    // Check if email already exists
    let user = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } }
      ]
    });
    if (user) {
      return res.status(400).json({ message: "Email already registered." });
    }

    // Check if phone already exists
    user = await User.findOne({ phone: normalizedPhone });
    if (user) {
      return res.status(400).json({ message: "Phone number already registered." });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    // Validate Gmail-only requirement
    const gmailDomains = ['gmail.com', 'googlemail.com'];
    const emailDomain = normalizedEmail.split('@')[1]?.toLowerCase();
    if (!gmailDomains.includes(emailDomain)) {
      return res.status(400).json({ message: "Only Gmail accounts are allowed. Please use a @gmail.com email address." });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    // Validate department
    const validDepartments = ["Roads", "Water", "Sanitation", "Electricity", "Other"];
    if (!validDepartments.includes(department)) {
      return res.status(400).json({ message: "Invalid department. Must be one of: Roads, Water, Sanitation, Electricity, Other" });
    }

    // Use Nominatim to get location details if needed
    let finalLocation = departmentLocation || {};
    const hasProvidedCoordinates =
      departmentLocation &&
      departmentLocation.latitude &&
      departmentLocation.longitude;

    if (hasProvidedCoordinates) {
      finalLocation = {
        address: departmentLocation.address || "",
        city: departmentLocation.city || "",
        latitude: departmentLocation.latitude,
        longitude: departmentLocation.longitude,
      };
    } else if (departmentLocation && departmentLocation.address && departmentLocation.city) {
      try {
        // Try to get coordinates from address using Nominatim forward geocoding
        const axios = require("axios");
        const searchQuery = `${departmentLocation.address}, ${departmentLocation.city}`;
        const nominatimResponse = await axios.get(
          "https://nominatim.openstreetmap.org/search",
          {
            params: {
              q: searchQuery,
              format: "json",
              addressdetails: 1,
              limit: 1,
            },
            headers: {
              "User-Agent": "civic-issue-app/1.0",
            },
          }
        );

        if (nominatimResponse.data && nominatimResponse.data.length > 0) {
          const result = nominatimResponse.data[0];
          finalLocation = {
            address: departmentLocation.address,
            city:
              departmentLocation.city ||
              result.address?.city ||
              result.address?.town ||
              "",
            latitude: result.lat,
            longitude: result.lon,
          };
        }
      } catch (error) {
        console.warn(
          "Nominatim geocoding failed, using provided location:",
          error.message
        );
        // Continue with provided location if Nominatim fails
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    user = new User({
      name: name.trim(),
      phone: normalizedPhone,
      email: normalizedEmail,
      password: hashedPassword,
      role: "authority",
      department: department,
      departmentLocation: finalLocation,
      isVerified: false, // Explicitly set to false
      otp: generateOTP(),
      otpExpires: getOTPExpiry()
    });

    await user.save();
    console.log(`[REGISTER-AUTHORITY] Authority saved successfully:`);
    console.log(`  - ID: ${user._id}`);
    console.log(`  - Email: ${user.email}`);
    console.log(`  - Name: ${user.name}`);
    console.log(`  - Department: ${user.department}`);
    console.log(`  - Database: ${user.db?.databaseName || 'civic-app'}`);
    console.log(`  - Collection: users`);

    try {
      await sendMail({
        to: user.email,
        subject: "Verify your Authority Account - Civic Platform",
        html: `
          <p>Hello ${user.name || "there"},</p>
          <p>Your authority account for the Civic Issue Management platform has been created.</p>
          <p><strong>Your Verification OTP is:</strong></p>
          <h2 style="color: #667eea;">${user.otp}</h2>
          <p>This OTP is valid for 10 minutes.</p>
          <p>Please enter this OTP to complete your registration.</p>
          <p>Best regards,<br/>Civic Connect Team</p>
        `,
      });
    } catch (mailErr) {
      console.warn("Authority OTP email failed:", mailErr.message);
    }

    return res.status(201).json({
      message: "Registration successful. Please check your email for OTP verification.",
      user: {
        email: user.email,
        isVerified: false
      }
    });
  } catch (err) {
    console.error("Authority Register Error:", err);

    // Handle duplicate key errors
    if (err.code === 11000 || err.code === 11001) {
      const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
      const fieldName = field === 'phone' ? 'Phone number' :
        field === 'email' ? 'Email' :
          field.charAt(0).toUpperCase() + field.slice(1);
      return res.status(400).json({
        message: `${fieldName} is already registered. Please use a different ${field === 'phone' ? 'phone number' : field}.`
      });
    }

    // Handle validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }

    res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

/**
 * REGISTER USER (Citizen)
 * POST /api/auth/register
 */
router.post("/register", async (req, res) => {
  try {
    const { name, age, phone, email, password } = req.body;

    if (!name || !age || !phone || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Validate age is a number
    const numericAge = Number(age);
    if (Number.isNaN(numericAge) || numericAge <= 0 || numericAge > 150) {
      return res.status(400).json({ message: "Please enter a valid age." });
    }

    // Normalize inputs
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    // Check if email already exists
    let user = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { email: { $regex: new RegExp(`^${normalizedEmail}$`, 'i') } }
      ]
    });
    if (user) {
      return res.status(400).json({ message: "Email already registered." });
    }

    // Check if phone already exists
    user = await User.findOne({ phone: normalizedPhone });
    if (user) {
      return res.status(400).json({ message: "Phone number already registered." });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    // Validate Gmail-only requirement
    const gmailDomains = ['gmail.com', 'googlemail.com'];
    const emailDomain = normalizedEmail.split('@')[1]?.toLowerCase();
    if (!gmailDomains.includes(emailDomain)) {
      return res.status(400).json({ message: "Only Gmail accounts are allowed. Please use a @gmail.com email address." });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    user = new User({
      name: name.trim(),
      age: numericAge,
      phone: normalizedPhone,
      email: normalizedEmail,
      password: hashedPassword,
      isVerified: false,
      otp: generateOTP(),
      otpExpires: getOTPExpiry()
    });

    await user.save();

    try {
      await sendMail({
        to: user.email,
        subject: "Verify your Civic Connect Account",
        html: `
          <p>Hi ${user.name || "there"},</p>
          <p>Thank you for registering with the Civic Issue Management platform.</p>
          <p><strong>Your Verification OTP is:</strong></p>
          <h2 style="color: #667eea;">${user.otp}</h2>
          <p>This OTP is valid for 10 minutes.</p>
          <p>Please enter this OTP to verify your account.</p>
          <p>Best regards,<br/>Civic Connect Team</p>
        `,
      });
    } catch (mailErr) {
      console.warn("Citizen OTP email failed:", mailErr.message);
    }

    return res.status(201).json({
      message: "User registered. Please check email for OTP.",
      email: user.email
    });
  } catch (err) {
    console.error("Register Error:", err);

    // Handle duplicate key errors (MongoDB unique constraint violations)
    if (err.code === 11000 || err.code === 11001) {
      const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : 'field';
      const fieldName = field === 'phone' ? 'Phone number' :
        field === 'email' ? 'Email' :
          field.charAt(0).toUpperCase() + field.slice(1);
      return res.status(400).json({
        message: `${fieldName} is already registered. Please use a different ${field === 'phone' ? 'phone number' : field}.`
      });
    }

    // Handle validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }

    // Don't expose internal error details to client
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
});

/**
 * LOGIN USER
 * POST /api/auth/login
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Missing fields." });
    }

    // Normalize email (lowercase and trim)
    const normalizedEmail = email.trim().toLowerCase();

    console.log(`[LOGIN] Attempting login for email: ${normalizedEmail}`);

    // Find user with case-insensitive email match
    const user = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { email: { $regex: new RegExp(`^${normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } }
      ]
    });

    if (!user) {
      console.log(`[LOGIN] No user found for email: ${normalizedEmail}`);
      return res.status(404).json({ message: "No account found." });
    }

    console.log(`[LOGIN] User found: ${user.name} (${user.role})`);

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log(`[LOGIN] Invalid password for user: ${user.email}`);
      return res.status(400).json({ message: "Invalid credentials." });
    }

    // Generate NEW OTP for Login (2FA)
    const loginOtp = generateOTP();
    user.otp = loginOtp;
    user.otpExpires = getOTPExpiry();
    await user.save();

    try {
      await sendMail({
        to: user.email,
        subject: "Login OTP - Civic Connect",
        html: `
          <p>Hello ${user.name || "User"},</p>
          <p>We received a login request for your account.</p>
          <p><strong>Your Login OTP is:</strong></p>
          <h2 style="color: #667eea;">${loginOtp}</h2>
          <p>This OTP is valid for 10 minutes.</p>
          <p>If you did not request this, please ignore this email.</p>
          <p>Best regards,<br/>Civic Connect Team</p>
        `,
      });
      console.log(`[LOGIN] OTP sent to ${user.email}`);
    } catch (mailErr) {
      console.warn(`[LOGIN] Failed to send OTP email: ${mailErr.message}`);
      return res.status(500).json({ message: "Failed to send verification email." });
    }

    return res.json({
      message: "OTP sent to your email. Please verify.",
      requiresOtp: true,
      email: user.email
    });
  } catch (err) {
    console.error("[LOGIN] Login Error:", err);
    console.error("[LOGIN] Error stack:", err.stack);
    res.status(500).json({ message: "Server error", error: process.env.NODE_ENV === 'development' ? err.message : undefined });
  }
});

/**
 * VERIFY OTP
 * POST /api/auth/verify-otp
 */
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (!user.otp || !user.otpExpires) {
      return res.status(400).json({ message: "No OTP request found. Please request a new OTP." });
    }

    if (user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP." });
    }

    if (new Date() > user.otpExpires) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    // OTP Verified
    user.otp = undefined;
    user.otpExpires = undefined;
    user.isVerified = true;
    await user.save();

    // Generate Token
    const token = jwt.sign({ id: user._id }, JWT_SECRET, {
      expiresIn: "7d",
    });

    console.log(`[VERIFY-OTP] Verification successful for user: ${user.email}`);

    return res.json({
      message: "Verification successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        age: user.age,
        phone: user.phone,
        email: user.email,
        role: user.role || "citizen",
        department: user.department,
        departmentLocation: user.departmentLocation,
        expoPushToken: user.expoPushToken,
      },
    });
  } catch (err) {
    console.error("[VERIFY-OTP] Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * RESEND OTP
 * POST /api/auth/resend-otp
 */
router.post("/resend-otp", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Generate NEW OTP
    const newOtp = generateOTP();
    user.otp = newOtp;
    user.otpExpires = getOTPExpiry();
    await user.save();

    try {
      await sendMail({
        to: user.email,
        subject: "New OTP - Civic Connect",
        html: `
          <p>Hello ${user.name || "User"},</p>
          <p>You requested a new OTP.</p>
          <p><strong>Your OTP is:</strong></p>
          <h2 style="color: #667eea;">${newOtp}</h2>
          <p>This OTP is valid for 10 minutes.</p>
          <p>Best regards,<br/>Civic Connect Team</p>
        `,
      });
      console.log(`[RESEND-OTP] New OTP sent to ${user.email}`);
    } catch (mailErr) {
      console.warn(`[RESEND-OTP] Failed to send email: ${mailErr.message}`);
      return res.status(500).json({ message: "Failed to send OTP email." });
    }

    return res.json({ message: "New OTP sent successfully." });
  } catch (err) {
    console.error("[RESEND-OTP] Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET CURRENT USER
 * GET /api/auth/me
 */
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    return res.json({
      id: user._id,
      name: user.name,
      age: user.age,
      phone: user.phone,
      email: user.email,
      role: user.role || "citizen",
      department: user.department,
      departmentLocation: user.departmentLocation,
      expoPushToken: user.expoPushToken,
    });
  } catch (err) {
    console.error("Get Me Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * SAVE / UPDATE EXPO PUSH TOKEN
 * POST /api/auth/push-token
 */
router.post("/push-token", auth, async (req, res) => {
  try {
    const { expoPushToken } = req.body;
    if (!expoPushToken) {
      return res.status(400).json({ message: "expoPushToken is required" });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { expoPushToken },
      { new: true }
    ).select("id name email expoPushToken");

    return res.json({
      message: "Push token updated",
      user,
    });
  } catch (err) {
    console.error("Push token save error:", err);
    res.status(500).json({ message: "Failed to save push token" });
  }
});

/**
 * FORGOT PASSWORD - Request password reset
 * POST /api/auth/forgot-password
 */
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Validate Gmail-only requirement
    const gmailDomains = ['gmail.com', 'googlemail.com'];
    const emailDomain = normalizedEmail.split('@')[1]?.toLowerCase();
    if (!gmailDomains.includes(emailDomain)) {
      return res.status(400).json({ message: "Only Gmail accounts are allowed." });
    }

    const user = await User.findOne({ email: normalizedEmail });

    // Don't reveal if email exists or not (security best practice)
    if (!user) {
      return res.json({
        message: "If that email exists, a password reset link has been sent."
      });
    }

    // Generate reset token
    const crypto = require("crypto");
    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenExpiry = Date.now() + 3600000; // 1 hour

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(resetTokenExpiry);
    await user.save();

    // Generate reset URL - use web URL if available, otherwise provide token for manual entry
    const frontendUrl = process.env.FRONTEND_URL || process.env.WEB_URL;
    let resetInstructions = '';

    if (frontendUrl && !frontendUrl.includes('localhost') && !frontendUrl.includes('127.0.0.1')) {
      // If web URL is configured and not localhost, use it
      const resetUrl = `${frontendUrl.replace(/\/$/, '')}/reset-password?token=${resetToken}`;
      resetInstructions = `
        <p><strong>Option 1 - Click the button:</strong></p>
        <p><a href="${resetUrl}" style="background-color: #007AFF; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0;">Reset Password</a></p>
        <p><strong>Option 2 - Copy the link:</strong></p>
        <p style="word-break: break-all; background-color: #f5f5f5; padding: 10px; border-radius: 5px; font-family: monospace; font-size: 12px;">${resetUrl}</p>
        <p style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;"><strong>OR use the token method below:</strong></p>
      `;
    }

    // Always provide token for manual entry (works for both mobile and web)
    resetInstructions += `
      <p style="margin-top: ${frontendUrl ? '10px' : '0'};"><strong>Your password reset token is:</strong></p>
      <p style="font-family: monospace; font-size: 18px; background-color: #f5f5f5; padding: 20px; border-radius: 5px; word-break: break-all; text-align: center; font-weight: bold; color: #007AFF; border: 2px solid #007AFF;">${resetToken}</p>
      <p><strong>Instructions to reset password:</strong></p>
      <ol style="line-height: 1.8;">
        <li>Open the Civic Connect app (mobile or web)</li>
        <li>Go to Login screen</li>
        <li>Click "Forgot Password?"</li>
        <li>Click "Enter Reset Token" button</li>
        <li>Copy and paste the token above into the app</li>
        <li>Enter your new password and confirm it</li>
        <li>Click "Reset Password"</li>
      </ol>
    `;

    try {
      await sendMail({
        to: user.email,
        subject: "Password Reset Request - Civic Connect",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>Hello ${user.name || "there"},</p>
            <p>You requested to reset your password for your Civic Connect account.</p>
            <p><strong>This link/token is valid for 1 hour only.</strong></p>
            ${resetInstructions}
            <p style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
              <strong>Security Note:</strong> If you didn't request this password reset, please ignore this email. Your account remains secure.
            </p>
            <p style="margin-top: 20px; color: #666;">Best regards,<br/><strong>Civic Connect Team</strong></p>
          </div>
        `,
      });
    } catch (mailErr) {
      console.warn("Password reset email failed:", mailErr.message);
      return res.status(500).json({ message: "Failed to send reset email. Please try again later." });
    }

    return res.json({
      message: "If that email exists, a password reset link has been sent."
    });
  } catch (err) {
    console.error("Forgot Password Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * RESET PASSWORD - Reset password with token
 * POST /api/auth/reset-password
 */
router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: "Token and password are required." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token." });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and clear reset token
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    try {
      await sendMail({
        to: user.email,
        subject: "Password Reset Successful - Civic Connect",
        html: `
          <p>Hello ${user.name || "there"},</p>
          <p>Your password has been successfully reset.</p>
          <p>If you didn't make this change, please contact support immediately.</p>
          <p>Best regards,<br/>Civic Connect Team</p>
        `,
      });
    } catch (mailErr) {
      console.warn("Password reset confirmation email failed:", mailErr.message);
    }

    return res.json({ message: "Password reset successful. You can now login with your new password." });
  } catch (err) {
    console.error("Reset Password Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
