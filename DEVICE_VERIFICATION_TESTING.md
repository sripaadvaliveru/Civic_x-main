# Device Verification System - Testing Guide

## Prerequisites

1. **Backend running** on port 4000 ✅
2. **MongoDB connected** ✅
3. **User account** created (for authentication)

---

## Quick Test Method: Using the Test Script

I've created an automated test script below. First, let's set it up:

### Step 1: Get an Auth Token

You need to login first to get a JWT token:

```bash
# Login (replace with your actual credentials)
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"your-email@example.com\",\"password\":\"your-password\"}"
```

Save the `token` from the response - you'll need it!

---

## Manual Testing Steps

### Test 1: Check Your Public IP
```bash
curl http://localhost:4000/api/v1/device/ip
```

**Expected Response:**
```json
{
  "success": true,
  "ip": "your.public.ip"
}
```

---

### Test 2: Register a Device

**Windows PowerShell:**
```powershell
$token = "YOUR_JWT_TOKEN_HERE"

$body = @{
    device_id = "test-device-12345"
    device_fingerprint = @{
        os = "Android"
        version = "13"
        model = "Pixel 6"
    }
    gps_location = @{
        lat = 12.9716
        lon = 77.5946
    }
    device_metadata = @{
        os = "Android"
        os_version = "13.0"
        app_version = "1.0.0"
        manufacturer = "Google"
        model = "Pixel 6"
    }
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:4000/api/v1/device/register" `
  -Method POST `
  -Headers @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
  } `
  -Body $body
```

**Linux/Mac (bash):**
```bash
TOKEN="YOUR_JWT_TOKEN_HERE"

curl -X POST http://localhost:4000/api/v1/device/register \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "test-device-12345",
    "device_fingerprint": {
      "os": "Android",
      "version": "13",
      "model": "Pixel 6"
    },
    "gps_location": {
      "lat": 12.9716,
      "lon": 77.5946
    },
    "device_metadata": {
      "os": "Android",
      "os_version": "13.0",
      "app_version": "1.0.0",
      "manufacturer": "Google",
      "model": "Pixel 6"
    }
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Device registered successfully",
  "data": {
    "device_id": "test-device-12345",
    "status": "active",
    "trust_level": 100,
    "registered_at": "2024-12-09T00:42:00.000Z"
  }
}
```

---

### Test 3: Check Device Status

```bash
curl "http://localhost:4000/api/v1/device/status?device_id=test-device-12345"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "device_id": "test-device-12345",
    "status": "active",
    "is_trusted": true,
    "trust_level": 100,
    "verification_failures": 0,
    "last_verified_at": "2024-12-09T00:42:00.000Z",
    "registered_at": "2024-12-09T00:42:00.000Z",
    "risk_history": {
      "totalAttempts": 1,
      "blockedAttempts": 0,
      "otpRequiredAttempts": 0,
      "averageRiskScore": 0,
      "blockRate": "0.00"
    }
  }
}
```

---

### Test 4: Test IP Verification (Simulated VPN Detection)

To fully test the verification system, you'd normally need to:
1. Connect from a different IP (e.g., using a VPN)
2. Submit an issue with device_verification data
3. System should detect the IP change and possibly require OTP

**Since we can't easily change IPs, let's check the MongoDB data instead:**

```bash
# Open MongoDB Compass and check these collections:
# - deviceregistrations
# - verificationlogs
# - otpverifications
```

---

### Test 5: Unregister Device

```powershell
# PowerShell
$token = "YOUR_JWT_TOKEN_HERE"

Invoke-WebRequest -Uri "http://localhost:4000/api/v1/device/unregister" `
  -Method DELETE `
  -Headers @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
  } `
  -Body '{"device_id": "test-device-12345"}'
```

```bash
# Linux/Mac
curl -X DELETE http://localhost:4000/api/v1/device/unregister \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"device_id": "test-device-12345"}'
```

---

## Advanced Testing: Simulating Different Scenarios

### Scenario 1: Same Device, Same Location (Should Pass)
- Use same device_id
- Use same GPS coordinates
- Risk score: ~0 → ALLOW

### Scenario 2: Same Device, Different City (Should Warn)
- Use same device_id
- Change GPS to different city (e.g., lat: 28.6139, lon: 77.2090 for Delhi)
- Risk score: 10-30 → ALLOW with warning

### Scenario 3: Detect VPN (Would Block in Production)
- The system will call ProxyCheck.io API
- If VPN detected → Risk score +50
- Combined with other factors → May require OTP

---

## Checking the Database

### MongoDB Compass Queries

1. **View Registered Devices:**
   ```javascript
   // Collection: deviceregistrations
   db.deviceregistrations.find({}).sort({createdAt: -1})
   ```

2. **View Verification Logs:**
   ```javascript
   // Collection: verificationlogs
   db.verificationlogs.find({}).sort({createdAt: -1})
   ```

3. **View OTP Records:**
   ```javascript
   // Collection: otpverifications
   db.otpverifications.find({}).sort({createdAt: -1})
   ```

4. **Check Device Trust Levels:**
   ```javascript
   // Collection: deviceregistrations
   db.deviceregistrations.find({}, {
     device_id: 1,
     trust_level: 1,
     status: 1,
     verification_failures: 1
   })
   ```

---

## Expected Test Results

### ✅ Successful Device Registration
- Device appears in `deviceregistrations` collection
- Initial trust_level = 100
- Status = "active"
- Registration log entry in `verificationlogs`

### ✅ IP Geolocation Working
- `registered_ip_geo` contains country, city, ISP, etc.
- Run test from different locations to see geo data

### ✅ VPN Detection Working
- If you connect via VPN and register
- Check logs → should see `VPN_DETECTED` flag
- Risk score should be elevated

---

## Troubleshooting

### Issue: "Authentication required"
**Solution:** Make sure you include the Bearer token in Authorization header

### Issue: "Device already registered"
**Solution:** Use a different device_id or unregister the previous one

### Issue: IP geolocation returns null
**Solution:** 
- Check internet connection
- ip-api.com has rate limits (45 req/min)
- Wait a minute and try again

### Issue: VPN detection not working
**Solution:**
- ProxyCheck.io free tier: 1000/day
- Check console logs for API errors
- API might be rate limited

---

## Next: Testing with Mobile App

Once you integrate the mobile app:

1. **First Launch** → Device auto-registers
2. **Submit Issue** → Device verification runs
3. **Change Network/VPN** → Should trigger OTP
4. **Verify OTP** → Device trust restored

---

## Monitoring Tips

Watch the backend console for logs:
```
✅ Device registered successfully
🔍 IP geolocation: Delhi, India
⚠️  VPN detected for device: xxx
📧 OTP sent to: user@email.com
✅ OTP verified for device: xxx
```

---

## What to Expect

**Normal Usage (Same IP, Same Location):**
- ✅ Risk Score: 0-20
- ✅ Action: Allowed
- ✅ Trust Level: Increases over time

**Suspicious Activity (VPN, Different Location):**
- ⚠️ Risk Score: 50-100
- ⚠️ Action: Blocked or OTP required
- ⚠️ Trust Level: Decreases

**After OTP Verification:**
- ✅ Trust Level: Restored
- ✅ Action: Allowed
- ✅ Device status: Back to active

---

Ready to test? Start with Test 1 and work your way through! 🚀
