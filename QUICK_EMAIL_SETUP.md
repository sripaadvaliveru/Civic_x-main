# 📧 QUICK EMAIL SETUP (5 Minutes)

## ❌ **Current Status: Email NOT Configured**

Your `.env` file is missing email settings. Follow these steps:

---

## ✅ **STEP 1: Get Gmail App Password** (2 minutes)

1. Open: https://myaccount.google.com/apppasswords
2. If asked to enable 2-Step Verification first, do it
3. Click **"Create"** or select:
   - App: **Mail**
   - Device: **Other** → Type "Civic Backend"
4. Click **Generate**
5. **COPY the 16-character password** (like: `abcd efgh ijkl mnop`)
6. Remove spaces: `abcdefghijklmnop`

---

## ✅ **STEP 2: Edit .env File** (1 minute)

Open: `backend/.env`

Add these lines (or update if they exist):

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password-here
SMTP_FROM=Civic Connect <your-email@gmail.com>
```

**Replace:**
- `your-email@gmail.com` → Your actual Gmail address
- `your-16-char-app-password-here` → The password from Step 1 (NO SPACES!)

**Example:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=john@gmail.com
SMTP_PASS=abcdefghijklmnop
SMTP_FROM=Civic Connect <john@gmail.com>
```

---

## ✅ **STEP 3: Restart Backend** (30 seconds)

```powershell
# In backend terminal, press Ctrl+C to stop
# Then restart:
npm start
```

You should see:
```
✅ SMTP mailer configured and verified
```

---

## ✅ **STEP 4: Test Email** (30 seconds)

```powershell
cd backend
node test-email.js
```

Enter your email when asked, and check your inbox!

---

## 🎯 **That's It!**

Once you see "✅ SMTP mailer configured", emails will work!

**OTP emails will now be sent when users:**
- Register
- Login
- Reset password
- Need device verification

---

## 🆘 **Need Help?**

See: `EMAIL_SETUP_GUIDE.md` for detailed troubleshooting
