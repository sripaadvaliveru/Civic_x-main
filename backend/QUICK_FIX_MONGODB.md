# Quick Fix: MongoDB Connection

## Your Current IP Address
**103.15.228.94**

## Quick Steps to Fix MongoDB Connection

### Step 1: Whitelist Your IP in MongoDB Atlas

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Log in to your account
3. Click on **"Network Access"** in the left sidebar
4. Click **"Add IP Address"** button
5. You have two options:
   
   **Option A (Recommended):** Click **"Add Current IP Address"** button
   - This will automatically add your current IP
   
   **Option B (Manual):** Enter your IP manually:
   - IP Address: `103.15.228.94`
   - Comment: "Development Machine"
6. Click **"Confirm"**
7. **Wait 1-2 minutes** for the changes to take effect

### Step 2: Verify Your Connection String

Make sure your `.env` file has the correct connection string:

```env
MONGO_URI="mongodb+srv://namratha_g:DL3YdhIDEXkPUAoG@cluster.bnedozb.mongodb.net/civic"
```

**Important:** Make sure:
- The username (`namratha_g`) is correct
- The password (`DL3YdhIDEXkPUAoG`) is correct and doesn't have any special characters that need URL encoding
- The database name (`civic`) is included at the end

### Step 3: Test the Connection

After whitelisting your IP, restart the server:

```powershell
cd backend
npm start
```

You should see:
```
✅ MongoDB Connected
📊 Database: civic
```

### Alternative: Use Local MongoDB (If Atlas doesn't work)

If you continue having issues with Atlas, you can use local MongoDB:

1. Install MongoDB locally: https://www.mongodb.com/try/download/community
2. Update your `.env` file:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/civic
   ```
3. Make sure MongoDB service is running
4. Restart the server

## Common Issues

### Issue: "IP not whitelisted"
**Solution:** Follow Step 1 above to whitelist your IP address.

### Issue: "Authentication failed"
**Solution:** 
- Check your username and password in the connection string
- If your password has special characters, you may need to URL encode them
- Reset your database user password in MongoDB Atlas if needed

### Issue: "Connection timeout"
**Solution:**
- Wait 1-2 minutes after whitelisting IP
- Check your internet connection
- Verify the connection string is correct

## Need Help?

If you're still having issues:
1. Check `MONGODB_SETUP.md` for detailed instructions
2. Check `FIX_MONGODB_ATLAS.md` for Atlas-specific troubleshooting
3. Verify your connection string format matches: `mongodb+srv://username:password@cluster.mongodb.net/database`

