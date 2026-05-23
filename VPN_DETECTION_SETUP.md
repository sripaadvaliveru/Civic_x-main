# ✅ VPN DETECTION RE-ADDED - SETUP GUIDE

## 🔐 **VPN Detection with IPQualityScore**

Your app now has **premium VPN detection** using IPQualityScore API!

---

## 📋 **What Was Added:**

### **1. Backend (`backend/utils/deviceVerification.js`)**
✅ IPQualityScore API integration (primary)  
✅ ProxyCheck.io fallback (if no IPQS key)  
✅ Comprehensive VPN/Proxy/Tor detection  
✅ Risk scoring and provider identification  

### **2. Backend (`backend/routes/issues.js`)**
✅ VPN check on every issue submission  
✅ Blocks VPN/Proxy/Tor users (403 error)  
✅ Detailed logging and error reporting  

### **3. Mobile App (`mobile/src/screens/ReportScreen.js`)**
✅ VPN error detection  
✅ User-friendly error messages  
✅ Clear instructions to disable VPN  

---

## 🔑 **SETUP (5 Minutes)**

### **Step 1: Get IPQualityScore API Key (FREE)**

1. Go to: https://www.ipqualityscore.com/create-account
2. Sign up for FREE account
3. Verify email
4. Go to Dashboard → API Keys
5. Copy your API Key

**Free Tier Includes:**
- ✅ 5,000 requests/month
- ✅ VPN detection
- ✅ Proxy detection
- ✅ Tor detection
- ✅ Fraud scoring
- ✅ 99.9% uptime

---

### **Step 2: Add API Key to .env**

Open `backend/.env` and add:

```env
# IPQualityScore VPN Detection (Primary - Recommended)
IPQS_API_KEY=your_api_key_here

# OR use this alternate name:
IPQUALITYSCORE_KEY=your_api_key_here

# ProxyCheck.io (Fallback - Optional)
PROXYCHECK_API_KEY=your_proxycheck_key_optional
```

**Example:**
```env
IPQS_API_KEY=abc123def456ghi789
```

---

### **Step 3: Restart Backend**

```powershell
# Stop backend (Ctrl+C)
# Then restart:
cd backend
node server.js
```

You should see:
```
[VPN CHECK] Using IPQualityScore API
```

---

## 🧪 **TESTING**

### **Test 1: Without VPN (Should Work)**
1. Disable VPN on phone
2. Submit issue
3. ✅ Should succeed

**Backend logs:**
```
[ISSUE CREATE] 🔍 Checking VPN for IP: xxx.xxx.xxx.xxx
[VPN CHECK] Using IPQualityScore API
[ISSUE CREATE] ✅ VPN check passed - No VPN detected
[ISSUE CREATE] Issue saved successfully
```

---

### **Test 2: With VPN (Should Block)**
1. Enable VPN on phone
2. Try to submit issue
3. ❌ Should show VPN detected error

**Mobile shows:**
```
🚫 VPN Detected

⚠️ Cannot submit while using VPN/Proxy/Tor.

🔒 Security Policy:
• VPN must be disabled
• Proxy/Tor not allowed

✅ To submit:
1. Disable VPN
2. Use regular network
3. Try again

Detected: ExpressVPN (or provider name)
```

**Backend logs:**
```
[ISSUE CREATE] 🚫 VPN/Proxy/Tor detected!
[ISSUE CREATE] Details: { VPN: true, Proxy: false, Tor: false, Risk: 85, Provider: 'ExpressVPN', API: 'IPQualityScore' }
```

---

##  📊 **API Features**

### **IPQualityScore Returns:**
- `is_vpn` - VPN detected
- `is_proxy` - Proxy detected
- `is_tor` - Tor detected
- `fraud_score` - 0-100 (higher = riskier)
- `confidence` - Detection confidence
- `provider` - ISP/VPN provider name
- `asn` - Autonomous System Number
- `country` - Country code
- `connection_type` - Residential/Corporate/Mobile/Hosting
- `recent_abuse` - Recent abusive behavior
- `bot_status` - Bot detection

---

## 💰 **Pricing (If You Need More)**

| Plan | Requests | Price |
|------|----------|-------|
| **Free** | 5,000/month | $0 |
| Starter | 50,000/month | $39/mo |
| Business | 150,000/month | $99/mo |
| Enterprise | Custom | Custom |

**Current usage:** Check at https://www.ipqualityscore.com/user/usage

---

## 🔄 **Fallback Behavior**

If IPQualityScore API fails or no key is set:
1. ✅ Falls back to ProxyCheck.io (if key set)
2. ✅ Falls back to allow if both fail (fail-safe)
3. ✅ Logs errors but doesn't block users

**This ensures:**  
- No false positives blocking legitimate users
- High availability even if API is down
- Graceful degradation

---

## 📝 **Response Examples**

### **Without VPN:**
```json
{
  "is_vpn": false,
  "is_proxy": false,
  "is_tor": false,
  "risk_score": 0,
  "fraud_score": 2,
  "confidence": 98,
  "provider": "Verizon",
  "asn": 701,
  "country": "US",
  "connection_type": "Residential",
  "checked": true,
  "api_used": "IPQualityScore"
}
```

### **With VPN:**
```json
{
  "is_vpn": true,
  "is_proxy": false,
  "is_tor": false,
  "risk_score": 85,
  "fraud_score": 85,
  "confidence": 15,
  "provider": "ExpressVPN",
  "country": "PA",
  "connection_type": "Corporate",
  "recent_abuse": true,
  "checked": true,
  "api_used": "IPQualityScore"
}
```

---

## ⚙️ **Configuration Options**

In `backend/utils/deviceVerification.js`, you can adjust:

```javascript
params: {
  strictness: 1, // 0-3 (0=lenient, 3=strict)
  allow_public_access_points: true, // Allow public WiFi
  fast: true, // Faster checks
  mobile: true // Check mobile proxies
}
```

---

## 🎯 **Current Status:**

| Feature | Status |
|---------|--------|
| VPN Detection | ✅ Active |
| Proxy Detection | ✅ Active |
| Tor Detection | ✅ Active |
| IPQualityScore | ✅ Implemented |
| ProxyCheck Fallback | ✅ Implemented |
| Mobile Error Handling | ✅ Added |
| Logging | ✅ Comprehensive |

---

## 🚀 **Next Steps:**

1. **Get your FREE API key** from IPQualityScore
2. **Add to `.env` file**
3. **Restart backend**
4. **Test with VPN on/off**
5. **Done!** ✅

---

**Your app now has enterprise-grade VPN detection!** 🔐
