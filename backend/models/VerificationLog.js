const mongoose = require('mongoose');

const verificationLogSchema = new mongoose.Schema({
    device_id: {
        type: String,
        required: true,
        index: true
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    event_type: {
        type: String,
        enum: [
            'registration',
            'report_attempt',
            'ip_mismatch',
            'vpn_detected',
            'gps_mismatch',
            'otp_sent',
            'otp_verified',
            'otp_failed',
            'admin_override',
            'device_suspended',
            'device_reactivated'
        ],
        required: true
    },
    ip_address: {
        type: String,
        required: true
    },
    ip_hash: String, // Hashed IP for privacy
    ip_geo: {
        country: String,
        region: String,
        city: String,
        lat: Number,
        lon: Number,
        isp: String,
        asn: String,
        timezone: String
    },
    gps_location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: [Number] // [longitude, latitude]
    },
    distance_km: Number, // Distance between IP geo and GPS
    flags: [{
        type: String,
        enum: [
            'VPN_DETECTED',
            'PROXY_DETECTED',
            'TOR_DETECTED',
            'GPS_IP_MISMATCH',
            'ISP_CHANGED',
            'FREQUENT_IP_CHANGES',
            'SUSPICIOUS_FINGERPRINT',
            'HIGH_RISK_COUNTRY',
            'DATACENTER_IP'
        ]
    }],
    risk_score: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    action_taken: {
        type: String,
        enum: ['allowed', 'allowed_with_warning', 'blocked', 'otp_required', 'admin_review_required'],
        required: true
    },
    vpn_check_result: {
        is_vpn: Boolean,
        is_proxy: Boolean,
        is_tor: Boolean,
        risk_score: Number,
        provider: String, // VPN provider name if detected
        checked_at: Date
    },
    issue_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Issue',
        required: false // Only for report attempts
    },
    admin_user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false // Only for admin actions
    },
    override_reason: String,
    user_agent: String,
    device_metadata: Object,
    notes: String
}, {
    timestamps: true
});

// Indexes
verificationLogSchema.index({ device_id: 1, createdAt: -1 });
verificationLogSchema.index({ user_id: 1, createdAt: -1 });
verificationLogSchema.index({ event_type: 1, createdAt: -1 });
verificationLogSchema.index({ action_taken: 1, createdAt: -1 });
verificationLogSchema.index({ risk_score: -1 });

// Static methods
verificationLogSchema.statics.getRecentIPChanges = async function (deviceId, hoursAgo = 24) {
    const cutoffTime = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);

    const logs = await this.find({
        device_id: deviceId,
        event_type: 'report_attempt',
        createdAt: { $gte: cutoffTime }
    }).select('ip_address').lean();

    const uniqueIPs = new Set(logs.map(log => log.ip_address));
    return uniqueIPs.size;
};

verificationLogSchema.statics.getDeviceRiskHistory = async function (deviceId, daysAgo = 30) {
    const cutoffTime = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

    const logs = await this.find({
        device_id: deviceId,
        createdAt: { $gte: cutoffTime }
    }).sort({ createdAt: -1 }).limit(100);

    const totalLogs = logs.length;
    const blockedCount = logs.filter(l => l.action_taken === 'blocked').length;
    const otpRequiredCount = logs.filter(l => l.action_taken === 'otp_required').length;
    const averageRiskScore = logs.reduce((sum, l) => sum + l.risk_score, 0) / totalLogs || 0;

    return {
        totalAttempts: totalLogs,
        blockedAttempts: blockedCount,
        otpRequiredAttempts: otpRequiredCount,
        averageRiskScore: Math.round(averageRiskScore),
        blockRate: totalLogs > 0 ? (blockedCount / totalLogs * 100).toFixed(2) : 0
    };
};

const VerificationLog = mongoose.model('VerificationLog', verificationLogSchema);

module.exports = VerificationLog;
