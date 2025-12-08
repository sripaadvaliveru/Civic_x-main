const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    age: { type: Number },
    phone: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // hashed password
    role: { type: String, enum: ["citizen", "authority", "admin"], default: "citizen" },
    city: String,
    municipalityType: String,
    expoPushToken: { type: String },
    // Password reset fields
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    // Authority-specific fields
    department: { type: String }, // e.g., "Roads", "Water", "Sanitation", "Electricity"
    departmentLocation: {
      address: String,
      city: String,
      latitude: String,
      longitude: String,
    },
    // OTP Fields
    otp: { type: String },
    otpExpires: { type: Date },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
