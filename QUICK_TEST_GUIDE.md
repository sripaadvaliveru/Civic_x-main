# Quick Start: Testing Device Verification

## 🚀 Easy 3-Step Test

### Step 1: Create a Test User (if you don't have one)

Open a new PowerShell window and run:

```powershell
$body = @{
    name = "Test User"
    email = "test@civic.app"
    password = "test123"
    phone = "9876543210"
    role = "citizen"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

**Save the token you receive!**

---

### Step 2: Test Device Registration

Replace `YOUR_TOKEN_HERE` with the token from Step 1:

```powershell
$token = "YOUR_TOKEN_HERE"

$body = @{
    device_id = "my-test-device-123"
    device_fingerprint = @{
        os = "Android"
        version = "13"
        model = "Test Phone"
    }
    gps_location = @{
        lat = 12.9716
        lon = 77.5946
    }
    device_metadata = @{
        os = "Android"
        os_version = "13.0"
        app_version = "1.0.0"
        manufacturer = "Test"
        model = "TestDevice"
    }
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/v1/device/register" `
  -Method POST `
  -Headers @{"Authorization"="Bearer $token"} `
  -ContentType "application/json" `
  -Body $body
```

**Expected Output:**
```json
{
  "success": true,
  "message": "Device registered successfully",
  "data": {
    "device_id": "my-test-device-123",
    "status": "active",
    "trust_level": 100,
    "registered_at": "..."
  }
}
```

---

### Step 3: Check Device Status

```powershell
Invoke-RestMethod -Uri "http://localhost:4000/api/v1/device/status?device_id=my-test-device-123"
```

**Expected Output:**
```json
{
  "success": true,
  "data": {
    "device_id": "my-test-device-123",
    "status": "active",
    "is_trusted": true,
    "trust_level": 100,
    "verification_failures": 0,
    "risk_history": {
      "totalAttempts": 1,
      "blockedAttempts": 0,
      "averageRiskScore": 0
    }
  }
}
```

---

## ✅ Success Indicators

If you see:
- ✅ `"success": true`
- ✅ `"status": "active"`
- ✅ `"trust_level": 100`

**Congratulations! The device verification system is working!** 🎉

---

## 🔍 View in MongoDB Compass

1. Open MongoDB Compass
2. Connect to your database
3. Look for these collections:
   - **deviceregistrations** - Your registered device
   - **verificationlogs** - Registration event log
4. You should see your test device with all the data!

---

## 🧪 Advanced Test: Simulate IP Mismatch

To test the VPN detection and OTP flow (advanced):

1. **Connect to a VPN** (if you have one)
2. **Register a new device** (use different device_id)
3. **Check the logs** - You should see:
   - VPN_DETECTED flag
   - Higher risk score
   - Possibly OTP requirement

---

## 📊 Quick Check Commands

### Get your public IP:
```powershell
Invoke-RestMethod "http://localhost:4000/api/v1/device/ip"
```

### List all your devices (in MongoDB Compass):
```javascript
db.deviceregistrations.find({}).pretty()
```

### Check verification logs:
```javascript
db.verificationlogs.find({}).sort({createdAt: -1}).limit(10).pretty()
```

---

## ❓ Troubleshooting

**Problem:** "Authentication required"
- **Solution:** Make sure you include the token in the Authorization header

**Problem:** "Device already registered"  
- **Solution:** Use a different device_id or delete the existing one

**Problem:** "Cannot connect to MongoDB"
- **Solution:** Make sure MongoDB is running and backend is connected

---

**That's it! You've successfully tested the device verification system!** 🚀

For more detailed testing, see `DEVICE_VERIFICATION_TESTING.md`
