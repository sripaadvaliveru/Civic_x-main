const express = require('express');
const router = express.Router();
const DeviceRegistration = require('../../../models/DeviceRegistration');
const VerificationLog = require('../../../models/VerificationLog');
const OTPVerification = require('../../../models/OTPVerification');
const {
    hashIP,
    hashFingerprint,
    getIPGeolocation,
    generateOTP,
    hashOTP,
    verifyIPAndLocation
} = require('../../../utils/deviceVerification');
const nodemailer = require('nodemailer');

// Middleware to get client IP
function getClientIP(req) {
    return req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.headers['x-real-ip'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.ip;
}

/**
 * @route   POST /api/v1/device/register
 * @desc    Register a new device
 * @access  Private (requires authentication)
 */
router.post('/register', async (req, res) => {
    try {
        const {
            device_id,
            device_fingerprint,
            gps_location, // { lat, lon }
            device_metadata, // { os, os_version, app_version, manufacturer, model }
            device_secret // Optional
        } = req.body;

        // Validate required fields
        if (!device_id || !device_fingerprint || !gps_location) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: device_id, device_fingerprint, gps_location'
            });
        }

        if (!req.user || !req.user._id) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        // Get client IP
        const client_ip = getClientIP(req);
        const ip_hash = hashIP(client_ip);
        const fingerprint_hash = hashFingerprint(device_fingerprint);

        // Get IP geolocation
        const ip_geo = await getIPGeolocation(client_ip);

        // Check if device already registered
        const existingDevice = await DeviceRegistration.findOne({ device_id });

        if (existingDevice) {
            return res.status(409).json({
                success: false,
                message: 'Device already registered',
                device_id
            });
        }

        // Create device registration
        const deviceReg = new DeviceRegistration({
            device_id,
            user_id: req.user._id,
            device_fingerprint_hash: fingerprint_hash,
            registered_ip_hash: ip_hash,
            registered_ip_geo: ip_geo || {},
            registration_location: {
                type: 'Point',
                coordinates: [gps_location.lon, gps_location.lat]
            },
            device_metadata: device_metadata || {},
            device_secret_hash: device_secret ? hashFingerprint(device_secret) : undefined,
            is_trusted: true,
            trust_level: 100,
            status: 'active',
            last_verified_at: Date.now(),
            last_verified_ip: client_ip
        });

        await deviceReg.save();

        // Log registration
        await VerificationLog.create({
            device_id,
            user_id: req.user._id,
            event_type: 'registration',
            ip_address: client_ip,
            ip_hash,
            ip_geo: ip_geo || {},
            gps_location: {
                type: 'Point',
                coordinates: [gps_location.lon, gps_location.lat]
            },
            flags: [],
            risk_score: 0,
            action_taken: 'allowed',
            user_agent: req.headers['user-agent']
        });

        res.status(201).json({
            success: true,
            message: 'Device registered successfully',
            data: {
                device_id: deviceReg.device_id,
                status: deviceReg.status,
                trust_level: deviceReg.trust_level,
                registered_at: deviceReg.createdAt
            }
        });

    } catch (error) {
        console.error('Device registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during device registration',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/v1/device/status
 * @desc    Get device registration status
 * @access  Private
 */
router.get('/status', async (req, res) => {
    try {
        const { device_id } = req.query;

        if (!device_id) {
            return res.status(400).json({
                success: false,
                message: 'device_id is required'
            });
        }

        const device = await DeviceRegistration.findOne({ device_id });

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not registered',
                registered: false
            });
        }

        // Get recent verification history
        const riskHistory = await VerificationLog.getDeviceRiskHistory(device_id, 30);

        res.json({
            success: true,
            data: {
                device_id: device.device_id,
                status: device.status,
                is_trusted: device.is_trusted,
                trust_level: device.trust_level,
                verification_failures: device.verification_failures,
                last_verified_at: device.last_verified_at,
                registered_at: device.createdAt,
                risk_history: riskHistory
            }
        });

    } catch (error) {
        console.error('Device status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

/**
 * @route   POST /api/v1/device/verify-otp
 * @desc    Verify OTP for device
 * @access  Private
 */
router.post('/verify-otp', async (req, res) => {
    try {
        const { device_id, otp_code } = req.body;

        if (!device_id || !otp_code) {
            return res.status(400).json({
                success: false,
                message: 'device_id and otp_code are required'
            });
        }

        // Find active OTP
        const otpRecord = await OTPVerification.findActiveOTP(device_id, otp_code);

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired OTP'
            });
        }

        if (!otpRecord.canAttempt()) {
            return res.status(400).json({
                success: false,
                message: 'OTP verification failed - too many attempts or expired'
            });
        }

        // Verify OTP
        if (otpRecord.otp_code === otp_code) {
            await otpRecord.markAsVerified();

            // Update device trust level
            const device = await DeviceRegistration.findOne({ device_id });
            if (device) {
                await device.incrementTrust(10);
                device.status = 'active';
                await device.save();
            }

            // Log successful verification
            await VerificationLog.create({
                device_id,
                user_id: req.user._id,
                event_type: 'otp_verified',
                ip_address: getClientIP(req),
                action_taken: 'allowed',
                risk_score: 0,
                flags: []
            });

            res.json({
                success: true,
                message: 'OTP verified successfully',
                data: {
                    verified: true,
                    pending_action: otpRecord.pending_action,
                    pending_data: otpRecord.pending_data
                }
            });

        } else {
            await otpRecord.incrementAttempt();

            res.status(400).json({
                success: false,
                message: 'Invalid OTP',
                attempts_remaining: otpRecord.max_attempts - otpRecord.attempts
            });
        }

    } catch (error) {
        console.error('OTP verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

/**
 * @route   DELETE /api/v1/device/unregister
 * @desc    Unregister a device
 * @access  Private
 */
router.delete('/unregister', async (req, res) => {
    try {
        const { device_id } = req.body;

        if (!device_id) {
            return res.status(400).json({
                success: false,
                message: 'device_id is required'
            });
        }

        const device = await DeviceRegistration.findOne({
            device_id,
            user_id: req.user._id
        });

        if (!device) {
            return res.status(404).json({
                success: false,
                message: 'Device not found or not authorized'
            });
        }

        await DeviceRegistration.deleteOne({ device_id });

        // Log device removal
        await VerificationLog.create({
            device_id,
            user_id: req.user._id,
            event_type: 'device_suspended',
            ip_address: getClientIP(req),
            action_taken: 'allowed',
            notes: 'Device unregistered by user'
        });

        res.json({
            success: true,
            message: 'Device unregistered successfully'
        });

    } catch (error) {
        console.error('Device unregistration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

/**
 * @route   GET /api/v1/device/ip
 * @desc    Get current public IP (helper endpoint for clients)
 * @access  Public
 */
router.get('/ip', (req, res) => {
    const client_ip = getClientIP(req);

    res.json({
        success: true,
        ip: client_ip
    });
});

module.exports = router;
