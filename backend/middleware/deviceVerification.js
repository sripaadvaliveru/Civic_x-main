const DeviceRegistration = require('../models/DeviceRegistration');
const VerificationLog = require('../models/VerificationLog');
const OTPVerification = require('../models/OTPVerification');
const {
    hashIP,
    verifyIPAndLocation,
    generateOTP,
    hashOTP
} = require('../utils/deviceVerification');
const nodemailer = require('nodemailer');

// Get client IP helper
function getClientIP(req) {
    return req.headers['x-forwarded-for']?.split(',')[0].trim() ||
        req.headers['x-real-ip'] ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        req.ip;
}

/**
 * Middleware to verify device before allowing critical operations
 * Used for issue submission, updates, etc.
 */
async function verifyDevice(req, res, next) {
    try {
        // Check if device verification is provided
        const deviceVerification = req.body.device_verification;

        if (!deviceVerification) {
            // If no device verification provided, allow but log
            console.warn('No device verification provided for request');
            return next();
        }

        const {
            device_id,
            gps_location, // { lat, lon }
            timestamp
        } = deviceVerification;

        if (!device_id) {
            return res.status(400).json({
                success: false,
                message: 'device_id is required in device_verification'
            });
        }

        // Get device registration
        const deviceReg = await DeviceRegistration.findOne({ device_id });

        if (!deviceReg) {
            return res.status(403).json({
                success: false,
                error_code: 'DEVICE_NOT_REGISTERED',
                message: 'Device not registered. Please register your device first.',
                requires_registration: true
            });
        }

        // Check device status
        if (deviceReg.status === 'blocked') {
            return res.status(403).json({
                success: false,
                error_code: 'DEVICE_BLOCKED',
                message: 'This device has been blocked. Please contact support.',
                contact_support: true
            });
        }

        if (deviceReg.status === 'suspended') {
            return res.status(403).json({
                success: false,
                error_code: 'DEVICE_SUSPENDED',
                message: 'Device is suspended due to suspicious activity. Please verify your identity.',
                requires_otp: true
            });
        }

        // Get current IP
        const current_ip = getClientIP(req);

        // Check recent IP changes
        const recentIPChanges = await VerificationLog.getRecentIPChanges(device_id, 24);

        // Perform IP and location verification
        const verification = await verifyIPAndLocation({
            registered_ip_hash: deviceReg.registered_ip_hash,
            registered_ip_geo: deviceReg.registered_ip_geo,
            current_ip,
            gps_location,
            device_id
        });

        // Add recent IP changes to risk score
        if (recentIPChanges > 5) {
            verification.flags.push('FREQUENT_IP_CHANGES');
            verification.risk_score += 25;

            // Re-evaluate action
            if (verification.risk_score >= 70) {
                verification.requires_otp = true;
                verification.action = 'blocked';
            }
        }

        // Log verification attempt
        const logEntry = await VerificationLog.create({
            device_id,
            user_id: req.user?._id || deviceReg.user_id,
            event_type: 'report_attempt',
            ip_address: current_ip,
            ip_hash: hashIP(current_ip),
            ip_geo: verification.current_ip_geo || {},
            gps_location: gps_location ? {
                type: 'Point',
                coordinates: [gps_location.lon, gps_location.lat]
            } : undefined,
            distance_km: verification.distance_km,
            flags: verification.flags,
            risk_score: verification.risk_score,
            action_taken: verification.action,
            vpn_check_result: verification.vpn_check,
            user_agent: req.headers['user-agent']
        });

        // Handle verification result
        if (verification.requires_otp) {
            // Generate and send OTP
            const otp = generateOTP(6);
            const otpHash = hashOTP(otp);

            // Get user email
            const user = await require('../models/User').findById(deviceReg.user_id);

            if (!user || !user.email) {
                return res.status(500).json({
                    success: false,
                    message: 'Unable to send OTP - user email not found'
                });
            }

            // Store OTP
            const otpRecord = await OTPVerification.create({
                device_id,
                user_id: deviceReg.user_id,
                otp_code: otp,
                otp_hash: otpHash,
                contact_method: 'email',
                contact_value: user.email,
                reason: verification.flags.includes('VPN_DETECTED') ? 'vpn_detected' : 'ip_mismatch',
                expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
                status: 'pending',
                ip_address: current_ip,
                pending_action: 'submit_report',
                pending_data: req.body // Store the original request
            });

            // Send OTP email
            await sendOTPEmail(user.email, otp, verification.flags);

            // Record failure in device registration
            await deviceReg.recordVerificationFailure();

            return res.status(403).json({
                success: false,
                error_code: 'VERIFICATION_REQUIRED',
                message: 'Device verification required. An OTP has been sent to your email.',
                requires_otp: true,
                risk_score: verification.risk_score,
                flags: verification.flags,
                otp_sent_to: maskEmail(user.email)
            });
        }

        if (verification.action === 'allowed_with_warning') {
            // Allow but warn - decrease trust slightly
            await deviceReg.decrementTrust(5);

            // Add warning to request for logging
            req.deviceVerificationWarning = {
                risk_score: verification.risk_score,
                flags: verification.flags
            };
        } else {
            // Fully allowed - increase trust
            await deviceReg.recordVerificationSuccess(current_ip);
        }

        // Attach verification info to request
        req.deviceVerification = verification;
        req.deviceRegistration = deviceReg;

        next();

    } catch (error) {
        console.error('Device verification middleware error:', error);

        // Fail open - don't block legitimate users due to service issues
        console.warn('Allowing request despite verification error');
        next();
    }
}

/**
 * Send OTP via email
 */
async function sendOTPEmail(email, otp, flags) {
    try {
        const transporter = nodemailer.createTransporter({
            host: process.env.EMAIL_HOST || 'smtp.gmail.com',
            port: process.env.EMAIL_PORT || 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const flagMessages = flags.map(flag => {
            const flagDescriptions = {
                'VPN_DETECTED': 'VPN or proxy detected',
                'GPS_IP_MISMATCH': 'Location mismatch between GPS and IP',
                'ISP_CHANGED': 'Different internet provider',
                'FREQUENT_IP_CHANGES': 'Unusual IP address changes'
            };
            return flagDescriptions[flag] || flag;
        }).join(', ');

        await transporter.sendMail({
            from: process.env.EMAIL_FROM || '"Civic App" <noreply@civic.app>',
            to: email,
            subject: 'Device Verification Required - Civic App',
            html: `
        <h2>Device Verification Required</h2>
        <p>We detected unusual activity on your device:</p>
        <ul>
          ${flags.map(f => `<li>${f}</li>`).join('')}
        </ul>
        <p>Your verification code is:</p>
        <h1 style="font-size: 32px; letter-spacing: 5px;">${otp}</h1>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't attempt to report an issue, please ignore this email.</p>
      `
        });

        console.log(`OTP sent to ${email}`);
    } catch (error) {
        console.error('Error sending OTP email:', error);
        throw error;
    }
}

/**
 * Mask email for privacy
 */
function maskEmail(email) {
    const [local, domain] = email.split('@');
    const maskedLocal = local.substring(0, 2) + '***' + local.substring(local.length - 1);
    return `${maskedLocal}@${domain}`;
}

/**
 * Optional device verification (doesn't block, just logs)
 */
async function optionalDeviceVerification(req, res, next) {
    try {
        const deviceVerification = req.body.device_verification;

        if (deviceVerification && deviceVerification.device_id) {
            const device = await DeviceRegistration.findOne({
                device_id: deviceVerification.device_id
            });

            if (device) {
                req.deviceRegistration = device;
            }
        }
    } catch (error) {
        console.error('Optional device verification error:', error);
    }

    next();
}

module.exports = {
    verifyDevice,
    optionalDeviceVerification,
    getClientIP
};
