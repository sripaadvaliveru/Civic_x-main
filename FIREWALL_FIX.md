# Mobile App Connection - Windows Firewall Fix

## Problem
Backend running on localhost:4000 but mobile app can't connect because Windows Firewall blocks it.

## Solution: Allow Port 4000

### Option 1: PowerShell Command (EASIEST)
Run PowerShell as Administrator and execute:

```powershell
New-NetFirewallRule -DisplayName "Civic Backend" -Direction Inbound -LocalPort 4000 -Protocol TCP -Action Allow
```

### Option 2: Windows Firewall GUI
1. Open **Windows Defender Firewall**
2. Click **Advanced settings**
3. Click **Inbound Rules** → **New Rule...**
4. Select **Port** → Next
5. Select **TCP** → Specific local ports: **4000** → Next
6. Select **Allow the connection** → Next
7. Check all profiles (Domain, Private, Public) → Next
8. Name: **Civic Backend Port 4000** → Finish

### After Firewall Fix

1. **Find Your PC's IP:**
   ```cmd
   ipconfig
   ```
   Look for "Wireless LAN adapter Wi-Fi" → IPv4 Address (e.g., 192.168.1.100)

2. **Test Backend from Another Device:**
   Open browser on your phone:
   ```
   http://YOUR_PC_IP:4000
   ```
   Should see: "🚀 Civic Backend Running Successfully"

3. **Update Mobile App:**
   - Open mobile app
   - Go to Setup/Settings screen
   - Enter: `http://YOUR_PC_IP:4000/api`
   - Save
   - Try logging in

## Verify Connection

From PC:
```cmd
curl http://localhost:4000
```

From Phone Browser:
```
http://192.168.1.100:4000
```
(Replace with your actual IP)

## Common IPs to Try

If 172.20.10.1 doesn't work, try:
- Your WiFi IP (from ipconfig)
- 192.168.1.x (common home router)
- 192.168.0.x (common home router)  
- 10.0.0.x (some routers)

## Still Not Working?

1. **Disable Antivirus temporarily** (to test)
2. **Check both devices on same WiFi network**
3. **Try USB debugging instead:**
   ```bash
   adb reverse tcp:4000 tcp:4000
   ```
   Then use `http://localhost:4000/api` in mobile app
