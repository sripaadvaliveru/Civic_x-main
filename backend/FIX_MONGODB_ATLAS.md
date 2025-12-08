# Fix MongoDB Atlas Connection

## Current Issue

Your `.env` file has a password placeholder that needs to be replaced with your actual MongoDB Atlas password.

## Step-by-Step Fix

### Step 1: Get Your MongoDB Atlas Password

**Option A: If you know your password:**
- Use that password (make sure it's correct)

**Option B: If you forgot or need to reset:**
1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Log in to your account
3. Click **"Database Access"** in the left sidebar
4. Find your user: `gopishettynamratha0408_db_user`
5. Click the **"Edit"** button (pencil icon)
6. Click **"Edit Password"**
7. Enter a new password (save it somewhere safe!)
8. Click **"Update User"**

### Step 2: Update Your .env File

1. Open `backend/.env` file
2. Find this line:
   ```
   MONGO_URI="mongodb+srv://gopishettynamratha0408_db_user:<db_password>@cluster.bnedozb.mongodb.net/"
   ```

3. Replace `<db_password>` with your actual password:
   ```
   MONGO_URI="mongodb+srv://gopishettynamratha0408_db_user:YOUR_ACTUAL_PASSWORD@cluster.bnedozb.mongodb.net/civic-app"
   ```

   **Important:**
   - Replace `YOUR_ACTUAL_PASSWORD` with your real password
   - Add `/civic-app` at the end (before the closing quote) for the database name
   - Keep the quotes around the connection string

4. Save the file

### Step 3: Whitelist Your IP Address

MongoDB Atlas requires your IP to be whitelisted:

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Click **"Network Access"** in the left sidebar
3. Click **"Add IP Address"**
4. Click **"Add Current IP Address"** (recommended)
   - OR add `0.0.0.0/0` to allow all IPs (⚠️ **Only for development!**)
5. Click **"Confirm"**
6. **Wait 1-2 minutes** for changes to take effect

### Step 4: Restart Your Backend Server

1. Stop your backend server (Ctrl+C)
2. Start it again:
   ```bash
   cd backend
   npm start
   ```

3. You should see:
   ```
   ✅ MongoDB Connected
   📊 Database: civic-app
   ```

## Example of Correct .env Entry

```env
MONGO_URI="mongodb+srv://gopishettynamratha0408_db_user:MyPassword123@cluster.bnedozb.mongodb.net/civic-app"
```

**Note:** Replace `MyPassword123` with your actual password!

## If Password Has Special Characters

If your password contains special characters like `@`, `#`, `%`, etc., you need to URL-encode them:

- `@` becomes `%40`
- `#` becomes `%23`
- `%` becomes `%25`
- `&` becomes `%26`
- `+` becomes `%2B`
- `=` becomes `%3D`

**Example:**
- Password: `My@Pass#123`
- Encoded: `My%40Pass%23123`
- Connection string: `mongodb+srv://username:My%40Pass%23123@cluster.mongodb.net/civic-app`

## Troubleshooting

### Error: "IP address not whitelisted"
- ✅ Solution: Follow Step 3 above to whitelist your IP

### Error: "Authentication failed"
- ✅ Solution: Double-check your password in .env file
- ✅ Make sure there are no extra spaces
- ✅ Try resetting the password in MongoDB Atlas

### Error: "Cannot connect to any servers"
- ✅ Solution: Check your internet connection
- ✅ Verify the cluster is running (not paused) in MongoDB Atlas
- ✅ Wait 1-2 minutes after whitelisting IP

### Still Not Working?
1. Check backend console for specific error messages
2. Verify your MongoDB Atlas cluster is running
3. Try creating a new database user with a simple password
4. Update MONGO_URI with the new credentials


