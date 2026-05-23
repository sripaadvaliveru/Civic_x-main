const mongoose = require('mongoose');

const deviceRegistrationSchema = new mongoose.Schema({
    device_id: {
        type: String,
        required: true,
        unique: true,
        index: true
    },
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    device_fingerprint_hash: {
        type: String,
        required: true
    },
    registered_ip_hash: {
        type: String,
        required: true
    },
    registered_ip_geo: {
        country: String,
        region: String,
        city: String,
        lat: Number,
        lon: Number,
        isp: String,
        asn: String,
        timezone: String
    },
    registration_location: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number], // [longitude, latitude]
            required: true
        }
    },
    device_metadata: {
        os: String,
        os_version: String,
        app_version: String,
        manufacturer: String,
        model: String,
        screen_resolution: String,
        user_agent: String
    },
    device_secret_hash: {
        type: String,
        required: false // Optional for additional security
    },
    is_trusted: {
        type: Boolean,
        default: true
    },
    trust_level: {
        type: Number,
        default: 100, // 0-100 score
        min: 0,
        max: 100
    },
    verification_failures: {
        type: Number,
        default: 0
    },
    last_verified_at: {
        type: Date,
        default: Date.now
    },
    last_verified_ip: String,
    status: {
        type: String,
        enum: ['active', 'suspended', 'blocked', 'pending_verification'],
        default: 'active'
    },
    suspension_reason: String,
    notes: String
}, {
    timestamps: true
});

// Indexes for performance
deviceRegistrationSchema.index({ user_id: 1, status: 1 });
deviceRegistrationSchema.index({ device_id: 1, status: 1 });
deviceRegistrationSchema.index({ 'registration_location': '2dsphere' }); // For geospatial queries

// Instance methods
deviceRegistrationSchema.methods.decrementTrust = function (amount = 10) {
    this.trust_level = Math.max(0, this.trust_level - amount);
    if (this.trust_level < 30) {
        this.status = 'pending_verification';
    }
    return this.save();
};

deviceRegistrationSchema.methods.incrementTrust = function (amount = 5) {
    this.trust_level = Math.min(100, this.trust_level + amount);
    if (this.trust_level >= 70 && this.status === 'pending_verification') {
        this.status = 'active';
    }
    return this.save();
};

deviceRegistrationSchema.methods.recordVerificationFailure = function () {
    this.verification_failures += 1;
    this.last_verified_at = Date.now();

    if (this.verification_failures >= 10) {
        this.status = 'suspended';
        this.suspension_reason = 'Too many verification failures';
    }

    return this.decrementTrust(15);
};

deviceRegistrationSchema.methods.recordVerificationSuccess = function (ip) {
    this.last_verified_ip = ip;
    this.last_verified_at = Date.now();
    return this.incrementTrust(5);
};

const DeviceRegistration = mongoose.model('DeviceRegistration', deviceRegistrationSchema);

module.exports = DeviceRegistration;
