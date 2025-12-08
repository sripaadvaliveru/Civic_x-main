# Mobile App Backend Connection Fix

## Problem
Mobile app is trying to connect to `http://172.20.10.10:4000` but your PC is at `172.20.10.1:4000`

## Solution 1: Use App Setup Screen (EASIEST)
1. Open the mobile app
2. Look for Setup/Settings screen  
3. Enter backend URL: `http://172.20.10.1:4000/api`
4. Save and try logging in again

## Solution 2: Restart Expo with Correct IP
1. Stop Expo (Ctrl+C)
2. Run: `npx expo start --host tunnel`
   OR
   Run: `npx expo start`
3. Make sure your phone and PC are on the same WiFi network
4. Scan the QR code again

## Solution 3: Hardcode IP (Temporary)
Edit `mobile/src/api/api.js` line 30:
```javascript
// Change from:
return `http://${hostAddress}:4000/api`;

// To:
return `http://172.20.10.1:4000/api`;
```

## Verify Backend is Running
Test from your PC:
```bash
curl http://172.20.10.1:4000
```

Should return: "🚀 Civic Backend Running Successfully"

## Common Issues
- **Firewall**: Make sure Windows Firewall allows port 4000
- **WiFi**: Phone and PC must be on same network  
- **Backend not running**: Check if `npm start` is running in backend folder
