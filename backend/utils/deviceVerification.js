const crypto = require('crypto');
const axios = require('axios');

/**
 * Hash an IP address with salt for privacy
 */
function hashIP(ip, salt = process.env.IP_HASH_SALT || 'civic-secure-salt-2024') {
    return crypto.createHash('sha256').update(ip + salt).digest('hex');
}

/**
 * Hash device fingerprint
 */
function hashFingerprint(fingerprint) {
    const fingerprintStr = typeof fingerprint === 'string'
        ? fingerprint
        : JSON.stringify(fingerprint);
    return crypto.createHash('sha256').update(fingerprintStr).digest('hex');
}

/**
 * Get IP geolocation using ip-api.com (free tier: 45 req/min)
 * Documentation: https://ip-api.com/docs/api:json
 */
async function getIPGeolocation(ip) {
    try {
        const response = await axios.get(`http://ip-api.com/json/${ip}`, {
            params: {
                fields: 'status,message,country,regionName,city,lat,lon,isp,as,timezone'
            },
            timeout: 5000
        });

        const data = response.data;

        if (data.status === 'fail') {
            console.warn('IP geolocation failed:', data.message);
            return null;
        }

        return {
            country: data.country,
            region: data.regionName,
            city: data.city,
            lat: data.lat,
            lon: data.lon,
            isp: data.isp,
            asn: data.as,
            timezone: data.timezone
        };
    } catch (error) {
        console.error('IP geolocation error:', error.message);
        return null;
    }
}

/**
 * Check if IP is VPN/Proxy using IPQualityScore (primary) or ProxyCheck.io (fallback)
 * IPQualityScore: https://www.ipqualityscore.com/documentation/proxy-detection/overview
 * ProxyCheck: https://proxycheck.io/api/ (fallback)
 * 
 * Free tier: 5,000 requests/month (IPQualityScore)
 */
async function checkVPN(ip) {
    try {
        // Try IPQualityScore first (better accuracy)
        const ipqsKey = process.env.IPQS_API_KEY || process.env.IPQUALITYSCORE_KEY;

        if (ipqsKey) {
            console.log('[VPN CHECK] Using IPQualityScore API');
            const url = `https://www.ipqualityscore.com/api/json/ip/${ipqsKey}/${ip}`;

            const response = await axios.get(url, {
                params: {
                    strictness: 1, // 0-3, higher = stricter
                    allow_public_access_points: true,
                    fast: true,
                    mobile: true
                },
                timeout: 5000
            });

            if (response.data.success) {
                return {
                    is_vpn: response.data.vpn || response.data.active_vpn || false,
                    is_proxy: response.data.proxy || false,
                    is_tor: response.data.tor || response.data.active_tor || false,
                    risk_score: response.data.fraud_score || 0,
                    provider: response.data.ISP || null,
                    confidence: 100 - (response.data.fraud_score || 0),
                    asn: response.data.ASN || null,
                    isp: response.data.ISP || null,
                    country: response.data.country_code || null,
                    connection_type: response.data.connection_type || null,
                    recent_abuse: response.data.recent_abuse || false,
                    bot_status: response.data.bot_status || false,
                    checked: true,
                    api_used: 'IPQualityScore'
                };
            }
        }

        // Fallback to ProxyCheck.io
        console.log('[VPN CHECK] Using ProxyCheck.io API (fallback)');
        const proxyCheckKey = process.env.PROXYCHECK_API_KEY || '';
        const url = proxyCheckKey
            ? `https://proxycheck.io/v2/${ip}?key=${proxyCheckKey}&vpn=1&asn=1`
            : `https://proxycheck.io/v2/${ip}?vpn=1&asn=1`;

        const response = await axios.get(url, {
            timeout: 5000
        });

        const data = response.data;

        if (data.status === 'error') {
            console.warn('VPN check error:', data.message);
            return {
                is_vpn: false,
                is_proxy: false,
                is_tor: false,
                risk_score: 0,
                provider: null,
                checked: false,
                api_used: 'ProxyCheck (error)'
            };
        }

        const ipData = data[ip];

        return {
            is_vpn: ipData.proxy === 'yes' || ipData.type === 'VPN',
            is_proxy: ipData.proxy === 'yes',
            is_tor: ipData.type === 'TOR',
            risk_score: parseInt(ipData.risk || 0),
            provider: ipData.provider || null,
            checked: true,
            api_used: 'ProxyCheck'
        };
    } catch (error) {
        console.error('VPN check error:', error.message);
        // Fail open - don't block if service is down
        return {
            is_vpn: false,
            is_proxy: false,
            is_tor: false,
            risk_score: 0,
            provider: null,
            checked: false,
            error: error.message,
            api_used: 'none (error)'
        };
    }
}

/**
 * Calculate distance between two geographic points using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance;
}

function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

/**
 * Verify device signature (HMAC-SHA256)
 */
function verifySignature(payload, signature, secret) {
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');

    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}

/**
 * Generate device signature
 */
function generateSignature(payload, secret) {
    return crypto
        .createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');
}

/**
 * Generate random OTP code
 */
function generateOTP(length = 6) {
    const digits = '0123456789';
    let otp = '';

    for (let i = 0; i < length; i++) {
        otp += digits[crypto.randomInt(0, digits.length)];
    }

    return otp;
}

/**
 * Hash OTP for storage
 */
function hashOTP(otp) {
    return crypto.createHash('sha256').update(otp).digest('hex');
}

/**
 * Comprehensive IP verification
 * Returns { allowed, risk_score, flags, action }
 */
async function verifyIPAndLocation(params) {
    const {
        registered_ip_hash,
        registered_ip_geo,
        current_ip,
        gps_location, // { lat, lon }
        device_id
    } = params;

    const flags = [];
    let risk_score = 0;
    const current_ip_hash = hashIP(current_ip);

    // Check 1: IP Match
    if (current_ip_hash !== registered_ip_hash) {
        flags.push('IP_CHANGED');
        risk_score += 20;
    }

    // Check 2: Get current IP geolocation
    const current_ip_geo = await getIPGeolocation(current_ip);

    if (!current_ip_geo) {
        // Unable to get IP geo - use GPS only
        flags.push('IP_GEO_UNAVAILABLE');
        risk_score += 10;
    } else {
        // Check 3: GPS vs IP location distance
        if (gps_location && gps_location.lat && gps_location.lon) {
            const distance = calculateDistance(
                current_ip_geo.lat,
                current_ip_geo.lon,
                gps_location.lat,
                gps_location.lon
            );

            if (distance > 200) {
                flags.push('GPS_IP_MISMATCH');
                risk_score += 30;
            } else if (distance > 50) {
                flags.push('GPS_IP_DISTANCE_WARNING');
                risk_score += 10;
            }
        }

        // Check 4: ISP consistency
        if (registered_ip_geo && registered_ip_geo.isp &&
            current_ip_geo.isp !== registered_ip_geo.isp) {
            flags.push('ISP_CHANGED');
            risk_score += 15;
        }
    }

    // Check 5: VPN/Proxy detection
    const vpnCheck = await checkVPN(current_ip);

    if (vpnCheck.is_vpn) {
        flags.push('VPN_DETECTED');
        risk_score += 50;
    }

    if (vpnCheck.is_proxy) {
        flags.push('PROXY_DETECTED');
        risk_score += 40;
    }

    if (vpnCheck.is_tor) {
        flags.push('TOR_DETECTED');
        risk_score += 60;
    }

    // Check 6: Recent IP changes (requires database check - done separately)
    // This will be checked in the route handler

    // Determine action based on risk score
    let action;
    if (risk_score >= 70) {
        action = 'blocked'; // Require OTP
    } else if (risk_score >= 40) {
        action = 'allowed_with_warning';
    } else {
        action = 'allowed';
    }

    return {
        allowed: action === 'allowed' || action === 'allowed_with_warning',
        requires_otp: action === 'blocked',
        risk_score,
        flags,
        action,
        current_ip_geo,
        vpn_check: vpnCheck,
        distance_km: current_ip_geo && gps_location
            ? calculateDistance(current_ip_geo.lat, current_ip_geo.lon, gps_location.lat, gps_location.lon)
            : null
    };
}

module.exports = {
    hashIP,
    hashFingerprint,
    getIPGeolocation,
    checkVPN,
    calculateDistance,
    verifySignature,
    generateSignature,
    generateOTP,
    hashOTP,
    verifyIPAndLocation
};
