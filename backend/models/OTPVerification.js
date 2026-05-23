const mongoose = require('mongoose');

const otpVerificationSchema = new mongoose.Schema({
    device_id: {
        type: String,
        required: true,
        index: true
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    otp_code: {
        type: String,
        required: true
    },
    otp_hash: {
        type: String,
        required: true // Hashed version for security
    },
    contact_method: {
        type: String,
        enum: ['email', 'sms'],
        default: 'email'
    },
    contact_value: String, // Email or phone number
    reason: {
        type: String,
        enum: ['ip_mismatch', 'vpn_detected', 'gps_mismatch', 'device_registration', 'admin_requested'],
        required: true
    },
    expires_at: {
        type: Date,
        required: true,
        index: true
    },
    is_verified: {
        type: Boolean,
        default: false
    },
    verified_at: Date,
    attempts: {
        type: Number,
        default: 0
    },
    max_attempts: {
        type: Number,
        default: 5
    },
    status: {
        type: String,
        enum: ['pending', 'verified', 'expired', 'failed'],
        default: 'pending'
    },
    ip_address: String,
    pending_action: {
        type: String, // e.g., 'submit_report', 'update_device'
        required: false
    },
    pending_data: mongoose.Schema.Types.Mixed // Store the action data until verified
}, {
    timestamps: true
});

// Indexes
otpVerificationSchema.index({ device_id: 1, status: 1 });
otpVerificationSchema.index({ expires_at: 1 }); // For TTL cleanup
otpVerificationSchema.index({ otp_hash: 1 });

// Instance methods
otpVerificationSchema.methods.isExpired = function () {
    return Date.now() > this.expires_at;
};

otpVerificationSchema.methods.canAttempt = function () {
    return this.attempts < this.max_attempts && !this.isExpired() && this.status === 'pending';
};

otpVerificationSchema.methods.incrementAttempt = async function () {
    this.attempts += 1;

    if (this.attempts >= this.max_attempts) {
        this.status = 'failed';
    }

    return this.save();
};

otpVerificationSchema.methods.markAsVerified = async function () {
    this.is_verified = true;
    this.verified_at = Date.now();
    this.status = 'verified';
    return this.save();
};

// Static methods
otpVerificationSchema.statics.cleanupExpired = async function () {
    const result = await this.updateMany(
        {
            status: 'pending',
            expires_at: { $lt: new Date() }
        },
        {
            $set: { status: 'expired' }
        }
    );

    return result.modifiedCount;
};

otpVerificationSchema.statics.findActiveOTP = async function (deviceId, otpCode) {
    return this.findOne({
        device_id: deviceId,
        otp_code: otpCode,
        status: 'pending',
        expires_at: { $gt: new Date() }
    });
};

// TTL index - automatically delete expired OTPs after 24 hours
otpVerificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 });

const OTPVerification = mongoose.model('OTPVerification', otpVerificationSchema);

module.exports = OTPVerification;
