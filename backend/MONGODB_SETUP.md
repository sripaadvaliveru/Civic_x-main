# MongoDB Setup Guide

This guide will help you set up MongoDB for the Civic Connect application.

## Option 1: MongoDB Atlas (Cloud - Recommended for Production)

MongoDB Atlas is a cloud-hosted MongoDB service. It's free for development and small projects.

### Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account
3. Create a new cluster (Free tier is fine for development)

### Step 2: Get Connection String

1. In MongoDB Atlas dashboard, click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Select **"Node.js"** as driver
4. Copy the connection string (it looks like: `mongodb+srv://username:password@cluster.mongodb.net/dbname`)

### Step 3: Whitelist Your IP Address

**This is the most common issue!** Your IP must be whitelisted in MongoDB Atlas.

1. In MongoDB Atlas, go to **"Network Access"** (left sidebar)
2. Click **"Add IP Address"**
3. For development, you can:
   - Click **"Add Current IP Address"** (recommended)
   - Or add **`0.0.0.0/0`** to allow all IPs (⚠️ **Only for development!** Not secure for production)
4. Click **"Confirm"**
5. **Wait 1-2 minutes** for changes to take effect

### Step 4: Create Database User

1. In MongoDB Atlas, go to **"Database Access"** (left sidebar)
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Enter username and password (save these!)
5. Set user privileges to **"Read and write to any database"** (for development)
6. Click **"Add User"**

### Step 5: Update Connection String

Replace the placeholders in your connection string:
- Replace `<username>` with your database username
- Replace `<password>` with your database password
- Replace `<dbname>` with your database name (e.g., `civic-app`)

Example:
```
mongodb+srv://myuser:mypassword@cluster.mongodb.net/civic-app?retryWrites=true&w=majority
```

### Step 6: Add to .env File

Create a `.env` file in the `backend` folder (if it doesn't exist):

```env
MONGO_URI=mongodb+srv://your-username:your-password@cluster.mongodb.net/civic-app?retryWrites=true&w=majority
PORT=4000
JWT_SECRET=your-secret-key-here
```

## Option 2: Local MongoDB (Recommended for Development)

If you prefer to run MongoDB locally on your machine:

### Step 1: Install MongoDB

**Windows:**
1. Download MongoDB from: https://www.mongodb.com/try/download/community
2. Run the installer
3. Choose "Complete" installation
4. Install as a Windows Service (recommended)

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

### Step 2: Verify MongoDB is Running

```bash
# Check if MongoDB is running
mongosh
# or
mongo
```

If you see the MongoDB shell, it's working!

### Step 3: Create .env File

Create a `.env` file in the `backend` folder:

```env
MONGO_URI=mongodb://127.0.0.1:27017/civic-app
PORT=4000
JWT_SECRET=your-secret-key-here
```

## Troubleshooting

### Error: "Could not connect to any servers"

**For MongoDB Atlas:**
- ✅ Check that your IP is whitelisted (Network Access)
- ✅ Verify your username and password are correct
- ✅ Make sure the connection string is correct
- ✅ Wait 1-2 minutes after whitelisting IP

**For Local MongoDB:**
- ✅ Make sure MongoDB service is running
- ✅ Check if MongoDB is listening on port 27017
- ✅ Try: `mongosh` or `mongo` to verify connection

### Error: "Authentication failed"

- ✅ Check username and password in connection string
- ✅ Verify database user exists in MongoDB Atlas
- ✅ Make sure user has read/write permissions

### Error: "ENOTFOUND" or "getaddrinfo"

- ✅ Check your internet connection
- ✅ Verify the connection string is correct
- ✅ For Atlas, make sure cluster is running (not paused)

## Quick Test

After setting up, test the connection:

```bash
cd backend
npm start
```

You should see:
```
✅ MongoDB Connected
📊 Database: civic-app
🚀 Server running on port 4000
```

If you see connection errors, check the error message - it will provide specific solutions!

