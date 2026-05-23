# 🔍 UPLOAD FAILED - DIAGNOSTIC GUIDE

## Common Causes & Solutions

### 1. **VPN Detection** 🚫
**Error:** "🚫 VPN Detected"  
**Cause:** VPN, Proxy, or Tor is enabled on your phone  
**Solution:**
```
1. Disable VPN on your phone
2. Use regular Wi-Fi/mobile data
3. Try submitting again
```

---

### 2. **Timeout Error** ⏰
**Error:** "Upload timeout! The server is taking too long"  
**Cause:** Image is too large or network is slow  
**Solution:**
```
1. Try without adding a photo first
2. If adding photo, use a smaller/compressed image
3. Check Wi-Fi signal strength
4. Try again with better network
```

---

### 3. **Network Error** 🌐
**Error:** "Network error! Cannot reach the server"  
**Cause:** Phone can't connect to backend  
**Solution:**
```
1. Make sure phone and PC are on SAME Wi-Fi
2. Check PC IP is still: 172.20.10.10
   Run: ipconfig | findstr IPv4
3. Check backend is running (see green text in terminal)
4. Check Windows Firewall allows port 4000
```

---

### 4. **Server Error (500)** 🔴
**Error:** "Server error" or generic "Upload failed"  
**Cause:** Backend crashed or has an error  

**Check Backend Terminal:**
Look for red error messages like:
```
❌ Error creating issue:
Error: ...
```

**Common backend errors:**

**a) Cloudinary Not Configured:**
```
Error: Must supply api_key
```
**Solution:** Images will save as base64 (works but larger)

**b) MongoDB Error:**
```
Error: connection failed
```
**Solution:** Make sure MongoDB is running

**c) VPN Check API Error:**
```
Error: ProxyCheck.io rate limit
```
**Solution:** Temporary - will work after limit resets

---

## 🧪 **STEP-BY-STEP DIAGNOSIS**

### **Step 1: Test WITHOUT Photo**
1. Open Report screen
2. Fill description only
3. Add location
4. **Don't add photo**
5. Submit

**If this works:** Problem is with image upload  
**If this fails too:** Problem is network or backend

---

### **Step 2: Check Backend Logs**
Look at backend terminal for:
```
[ISSUE CREATE] Received request ✅
[ISSUE CREATE] ✅ Device verification received
[ISSUE CREATE] 🔍 Checking VPN
[ISSUE CREATE] ✅ VPN check passed
[ISSUE CREATE] Issue saved successfully ✅
```

**If you see error:** Note what it says  
**If you see nothing:** Backend didn't receive request (network issue)

---

### **Step 3: Check Mobile Console**
In Expo terminal, look for:
```
[SUBMIT] Starting issue submission...
[SUBMIT] Device verification added
[SUBMIT] Sending request to /issues/create
```

**Then one of:**
```
[SUBMIT] Success! ✅
or
ERROR [SUBMIT] Error: ...
```

---

## 🔧 **QUICK FIXES**

### **Fix 1: Disable VPN**
If VPN is on, it will ALWAYS fail. Turn it off.

### **Fix 2: Restart Backend**
```powershell
# In backend terminal: Ctrl+C
# Then restart:
node server.js
```

### **Fix 3: Check IP Address**
```powershell
ipconfig | findstr IPv4
```
Should be: **172.20.10.10**

If different, update `mobile/src/api/api.js` line 30:
```javascript
return 'http://YOUR-NEW-IP:4000/api';
```

### **Fix 4: Test Backend Directly**
```powershell
curl http://localhost:4000/api/test-db
```
Should return JSON. If it hangs, backend is stuck.

---

## 📋 **INFORMATION TO COLLECT**

To help debug, note:

1. **Exact error message** shown in app
2. **Backend terminal output** when you submit
3. **Mobile console errors** in Expo terminal
4. **Are you adding a photo?** Yes/No
5. **Is VPN enabled?** Yes/No
6. **Same Wi-Fi?** Yes/No

---

## 🎯 **MOST LIKELY CAUSES**

Based on the logs I see:

1. **70% - VPN is enabled** → Turn off VPN
2. **20% - Image too large** → Try without photo
3. **10% - Network issue** → Check Wi-Fi/IP

---

## ✅ **Expected Success Flow**

When it works correctly:

**Mobile shows:**
```
[SUBMIT] Starting...
[SUBMIT] Device verification added
[SUBMIT] Sending request...
[SUBMIT] Success! ✅
```

**Backend shows:**
```
[ISSUE CREATE] Received request
[ISSUE CREATE] VPN check passed ✅
[ISSUE CREATE] Issue saved successfully ✅
Email sent to user ✅
```

**You see:**
```
✅ Issue reported successfully!
Navigate to My Issues screen
```

---

**Try submitting WITHOUT a photo first. If that works, the issue is with image upload. If it still fails, tell me the exact error message and I'll help!** 🚀
