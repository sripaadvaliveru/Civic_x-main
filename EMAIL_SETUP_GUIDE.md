# Email Setup Guide - Gmail

## 🔴 **Problem: Not Receiving OTP Emails**

The most common reason is **Gmail requires an App Password**, not your regular Gmail password.

---

## ✅ **Solution: Setup Gmail App Password**

### **Step 1: Enable 2-Step Verification**

1. Go to: https://myaccount.google.com/security
2. Click **"2-Step Verification"**
3. Click **"Get Started"**
4. Follow the steps to enable it (you'll need your phone)

### **Step 2: Create App Password**

1. Go to: https://myaccount.google.com/apppasswords
2. Or: Google Account → Security → 2-Step Verification → App passwords
3. Select app: **Mail**
4. Select device: **Other (Custom name)** → Type: "Civic Backend"
5. Click **"Generate"**
6. You'll see a **16-character password** like: `abcd efgh ijkl mnop`
7. **Copy this password** (remove spaces)

### **Step 3: Update .env File**

Open `backend/.env` and add/update:

```env
# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=abcdefghijklmnop
SMTP_FROM=Civic Connect <your-email@gmail.com>
```

**Replace:**
- `your-email@gmail.com` with YOUR Gmail address
- `abcdefghijklmnop` with the 16-char password (NO SPACES)

### **Step 4: Restart Backend**

```powershell
# Stop backend (Ctrl+C)
# Then restart:
cd backend
npm start
```

You should see:
```
✅ SMTP mailer configured and verified
```

---

## 🧪 **Test Email**

Run this test:

```powershell
cd backend
node test-email.js
```

If successful, you'll receive a test email!

---

## 🚨 **Common Errors**

### **Error: "Invalid login" or "BadCredentials"**
**Cause:** Using regular password instead of App Password  
**Fix:** Use App Password from Step 2

### **Error: "Less secure app access"**
**Cause:** Tried to use regular password  
**Fix:** Gmail doesn't allow this anymore. Use App Password

### **Error: "535-5.7.8 Username and Password not accepted"**
**Cause:** Wrong email or app password  
**Fix:** Double-check both are correct

---

## 📧 **Alternative: Use a Different Email Service**

If Gmail doesn't work, try:

### **Outlook/Hotmail:**
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

### **Yahoo:**
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

---

## ✅ **Quick Checklist**

Before testing:
- [ ] 2-Step Verification enabled on Google Account
- [ ] App Password generated
- [ ] `.env` file has correct `SMTP_USER` (email)
- [ ] `.env` file has correct `SMTP_PASS` (app password, no spaces)
- [ ] `.env` file has `SMTP_HOST=smtp.gmail.com`
- [ ] `.env` file has `SMTP_PORT=587`
- [ ] Backend restarted after changing `.env`
- [ ] Backend shows "✅ SMTP mailer configured"

---

## 🎯 **Final Check**

Run the test script:
```powershell
cd backend
node test-email.js
```

Check your inbox (and spam folder!) for the test email.

If you see it → **Email is working!** ✅  
If not → Check backend logs for error messages.
