# Device Registration & IP Verification Implementation Plan

## Overview
Implement a robust device registration and IP verification system to prevent VPN abuse, fake reports, and ensure location authenticity in the civic issue reporting app.

---

## Architecture Components

### 1. Device Registration (First-Time Setup)
**Endpoint:** `POST /api/v1/device/register`

**Client Collects:**
- `device_id`: Unique identifier (UUID v4 generated on device)
- `device_fingerprint`: Hash of device characteristics (OS, model, screen resolution, etc.)
- `device_public_ip`: Public IP at registration time (obtained from server)
- `device_metadata`: OS version, app version, manufacturer
- `registration_location`: GPS coordinates at registration
- `device_secret`: Optional shared secret for signing

**Server Stores:**
```javascript
DeviceRegistration {
  device_id: String (indexed, unique),
  user_id: ObjectId (ref to User),
  device_fingerprint_hash: String (SHA-256),
  registered_ip_hash: String (SHA-256 of IP),
  registered_ip_geo: {
    country: String,
    region: String,
    city: String,
    lat: Number,
    lon: Number,
    isp: String,
    asn: String
  },
  registration_location: {
    type: "Point",
    coordinates: [Number, Number] // [longitude, latitude]
  },
  device_metadata: Object,
  device_secret_hash: String (bcrypt),
  is_trusted: Boolean (default: true),
  created_at: Date,
  last_verified_at: Date,
  verification_failures: Number (default: 0),
  status: String (enum: ['active', 'suspended', 'blocked'])
}
```

---

### 2. Report Submission with Verification
**Endpoint:** `POST /api/v1/issues` (enhanced)

**Client Sends:**
```javascript
{
  // Standard issue data
  category: "Roads",
  description: "Pothole",
  location: { lat: 12.9716, lon: 77.5946 },
  images: [...],
  
  // NEW: Device verification payload
  device_verification: {
    device_id: "uuid-here",
    current_public_ip: "obtained from server pre-request",
    gps_location: { lat: 12.9716, lon: 77.5946 },
    timestamp: 1702123456789,
    signature: "signed-hash-of-payload" // HMAC-SHA256
  }
}
```

**Server Verification Flow:**
```
1. Retrieve DeviceRegistration by device_id
2. Verify signature (if device_secret exists)
3. Compare current_public_ip with registered_ip_hash
   
   IF MATCH:
     ✅ Allow report → proceed
   
   IF MISMATCH:
     → Run additional checks:
       a) IP Geolocation vs GPS distance check
       b) ISP/ASN consistency check
       c) VPN detection API call
       d) Rate of IP changes (suspicious if > 5/day)
     
     IF ALL CHECKS PASS:
       ✅ Allow with warning → log event
     
     IF CHECKS FAIL:
       ❌ Block report → require secondary auth (OTP)
       → Send OTP to registered email/phone
       → User must verify OTP to proceed
       → Increment verification_failures counter
```

---

### 3. IP Verification Checks

#### Check 1: IP Geolocation vs GPS Distance
```javascript
// Calculate distance between IP geo and GPS coordinates
const ipGeo = await getIPGeolocation(current_ip);
const distance = calculateDistance(
  ipGeo.lat, ipGeo.lon,
  gps_location.lat, gps_location.lon
);

// Threshold: 50km for same city, 200km for same region
if (distance > 200) {
  flags.push('GPS_IP_MISMATCH');
  risk_score += 30;
}
```

#### Check 2: VPN/Proxy Detection
```javascript
// Use VPN detection service (e.g., IPHub, ProxyCheck, IPQualityScore)
const vpnCheck = await detectVPN(current_ip);

if (vpnCheck.isVPN || vpnCheck.isProxy || vpnCheck.isTor) {
  flags.push('VPN_DETECTED');
  risk_score += 50;
}
```

#### Check 3: ISP/ASN Consistency
```javascript
// Check if ISP/ASN changed from registration
const currentISP = ipGeo.isp;
const registeredISP = deviceReg.registered_ip_geo.isp;

if (currentISP !== registeredISP) {
  flags.push('ISP_CHANGED');
  risk_score += 20;
}
```

#### Check 4: Rapid IP Changes
```javascript
// Check IP change frequency in last 24 hours
const recentIPChanges = await countRecentIPChanges(device_id, 24);

if (recentIPChanges > 5) {
  flags.push('FREQUENT_IP_CHANGES');
  risk_score += 25;
}
```

#### Risk Scoring
```javascript
// Total risk score determines action
if (risk_score >= 70) {
  return 'BLOCK'; // Require OTP
} else if (risk_score >= 40) {
  return 'WARN'; // Allow but log
} else {
  return 'ALLOW'; // Trusted
}
```

---

### 4. Secondary Authentication (OTP)
**When IP verification fails:**

**Endpoint:** `POST /api/v1/device/verify-otp`

```javascript
// 1. Generate OTP
const otp = generateOTP(6); // 6-digit code
await storeOTP(device_id, otp, expires_in_minutes: 10);

// 2. Send OTP
await sendEmail(user.email, {
  subject: "Verify Your Device",
  body: `Your verification code is: ${otp}. 
         We detected a new IP address for your device.`
});

// 3. User submits OTP
// If valid → allow report + update device as verified
// If invalid → block report
```

---

### 5. Admin Override & Management

#### Admin Dashboard Endpoints
```javascript
// Get flagged devices
GET /api/v1/admin/devices/flagged

// Review device verification failure
GET /api/v1/admin/devices/:device_id/logs

// Override block (manual approval)
POST /api/v1/admin/devices/:device_id/override
{
  reason: "User traveling, legitimate IP change",
  approved_ip: "new-ip-address",
  approved_by: admin_user_id
}

// Suspend device
POST /api/v1/admin/devices/:device_id/suspend
{
  reason: "Suspected abuse"
}
```

---

### 6. Audit Logging
**Store all verification events:**

```javascript
VerificationLog {
  device_id: String,
  user_id: ObjectId,
  event_type: String, // 'registration', 'report_attempt', 'ip_mismatch', 'otp_sent', 'override'
  ip_address: String,
  ip_geo: Object,
  gps_location: Object,
  flags: [String], // ['VPN_DETECTED', 'GPS_IP_MISMATCH']
  risk_score: Number,
  action_taken: String, // 'allowed', 'blocked', 'otp_required'
  timestamp: Date,
  user_agent: String
}
```

---

## Implementation Steps

### Phase 1: Database Models (Week 1)
- [ ] Create `DeviceRegistration` model
- [ ] Create `VerificationLog` model
- [ ] Create `OTPVerification` model
- [ ] Add indexes for performance

### Phase 2: Device Registration API (Week 1-2)
- [ ] Implement device registration endpoint
- [ ] Add device fingerprinting utility
- [ ] Store hashed IPs and device info
- [ ] Test registration flow

### Phase 3: IP Verification Logic (Week 2-3)
- [ ] Integrate IP geolocation service (free: ipapi.co or ip-api.com)
- [ ] Integrate VPN detection service (IPHub, ProxyCheck)
- [ ] Implement distance calculation (Haversine formula)
- [ ] Build risk scoring algorithm
- [ ] Test various scenarios

### Phase 4: OTP Flow (Week 3)
- [ ] Implement OTP generation
- [ ] Integrate email/SMS sending
- [ ] Create OTP verification endpoint
- [ ] Add rate limiting for OTP requests

### Phase 5: Admin Controls (Week 4)
- [ ] Build admin dashboard endpoints
- [ ] Create override mechanism
- [ ] Add device management UI
- [ ] Implement audit log viewer

### Phase 6: Mobile App Integration (Week 4-5)
- [ ] Add device registration on first launch
- [ ] Collect device fingerprint
- [ ] Sign payloads with device_secret
- [ ] Handle OTP verification UI
- [ ] Test end-to-end flow

### Phase 7: Testing & Monitoring (Week 5-6)
- [ ] Test with VPN scenarios
- [ ] Test with different ISPs
- [ ] Test traveling users
- [ ] Set up monitoring alerts
- [ ] Load testing

---

## Required External Services

### 1. IP Geolocation API
**Options:**
- **Free:** ip-api.com (45 req/min), ipapi.co (30,000/month)
- **Paid:** MaxMind GeoIP2, IPinfo, Abstract API

### 2. VPN Detection API
**Options:**
- **Free:** ProxyCheck.io (1,000/day), IPHub (1,000/day free tier)
- **Paid:** IPQualityScore, GetIPIntel, VPNBlocker

### 3. Email/SMS Service (for OTP)
- Already using: Nodemailer (email)
- SMS: Twilio, AWS SNS, or Firebase Cloud Messaging

---

## Security Considerations

### 1. Data Protection
- Hash all IPs before storage (SHA-256 + salt)
- Encrypt device_secret
- Use HTTPS for all communication
- Rate limit all endpoints

### 2. Privacy Compliance
- Inform users about device tracking
- Allow users to view their device data
- Provide device removal option
- GDPR compliance: right to be forgotten

### 3. Attack Prevention
- Rate limiting: 5 registration attempts per IP per hour
- Prevent enumeration: generic error messages
- Token expiration: OTPs expire in 10 minutes
- Brute force protection: lock after 5 failed OTP attempts

---

## Edge Cases & Handling

### 1. Legitimate IP Changes
✅ **Traveling users**: GPS matches new IP geo → allow with log
✅ **New ISP**: User can verify via OTP
✅ **Mobile data**: ISP may change frequently → lower penalty

### 2. Device Replacement
✅ User loses phone → can re-register with email verification
✅ Old device auto-suspended after 30 days of inactivity

### 3. Network Issues
✅ Unable to get IP geo → fall back to GPS-only verification
✅ VPN API timeout → allow but log for manual review

---

## API Endpoints Summary

```
POST   /api/v1/device/register          - Register new device
GET    /api/v1/device/status             - Check device status
POST   /api/v1/device/verify-otp         - Verify OTP
POST   /api/v1/device/update-ip          - Update trusted IP (after OTP)
DELETE /api/v1/device/unregister         - Remove device

POST   /api/v1/issues (enhanced)         - Submit issue with verification
GET    /api/v1/device/ip                 - Get current public IP (helper)

// Admin only
GET    /api/v1/admin/devices/flagged     - List flagged devices
GET    /api/v1/admin/devices/:id/logs    - View verification logs
POST   /api/v1/admin/devices/:id/override - Override block
POST   /api/v1/admin/devices/:id/suspend  - Suspend device
```

---

## Testing Scenarios

1. ✅ Normal report from registered device (same IP)
2. ✅ Report from new IP in same city (should allow with log)
3. ✅ Report from VPN (should block → require OTP)
4. ✅ Report with GPS 500km from IP location (should block)
5. ✅ Report from frequent IP changer (should flag)
6. ✅ Legitimate user traveling (OTP flow should work)
7. ✅ Admin override for blocked device
8. ✅ Device re-registration after phone reset

---

## Monitoring & Alerts

### Metrics to Track
- Device registration rate
- IP mismatch rate
- VPN detection rate
- OTP success rate
- Admin overrides count
- Blocked reports per day

### Alerts
- Alert if > 100 VPN detections per hour (potential attack)
- Alert if OTP failure rate > 50%
- Alert if admin overrides > 20 per day

---

## Cost Estimation (Monthly)

- IP Geolocation API: **Free tier** (or $10-50/month for paid)
- VPN Detection API: **Free tier** (or $20-100/month for paid)
- Extra server resources: **$5-10/month**
- SMS for OTP (optional): **$0.01-0.05 per SMS**

**Total: $0-150/month** depending on volume and tier chosen

---

## Next Steps

1. **Review this plan** - Any changes or additions needed?
2. **Choose external services** - Which IP geo and VPN detection services?
3. **Start Phase 1** - Shall I begin implementing the database models?

---

**Ready to start implementation? Let me know!** 🚀
