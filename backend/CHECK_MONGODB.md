# How to Check MongoDB Data

## Quick Check Commands

### Using MongoDB Shell (mongosh)

1. **Connect to MongoDB:**
   ```bash
   mongosh
   # or
   mongosh mongodb://127.0.0.1:27017/civic-app
   ```

2. **List all databases:**
   ```javascript
   show dbs
   ```

3. **Switch to civic-app database:**
   ```javascript
   use civic-app
   ```

4. **List collections:**
   ```javascript
   show collections
   ```
   You should see: `users` and `issues`

5. **View all users:**
   ```javascript
   db.users.find().pretty()
   ```

6. **View all issues:**
   ```javascript
   db.issues.find().pretty()
   ```

7. **Count documents:**
   ```javascript
   db.users.countDocuments()
   db.issues.countDocuments()
   ```

8. **View latest issue:**
   ```javascript
   db.issues.find().sort({createdAt: -1}).limit(1).pretty()
   ```

### Using MongoDB Compass (GUI)

1. **Download MongoDB Compass** (if not installed):
   - https://www.mongodb.com/try/download/compass

2. **Connect:**
   - Connection String: `mongodb://127.0.0.1:27017`
   - Click "Connect"

3. **Navigate:**
   - Select database: `civic-app`
   - Select collection: `users` or `issues`
   - View documents in the collection

## Common Issues

### Issue: Can't see data after saving

**Check:**
1. ✅ Is MongoDB running?
   ```bash
   # Windows: Check services
   Get-Service MongoDB*
   
   # Or check if port 27017 is listening
   netstat -an | findstr 27017
   ```

2. ✅ Are you looking in the correct database?
   - Database name: `civic-app` (not `civic` or `test`)
   - Collection names: `users` (plural), `issues` (plural)

3. ✅ Check backend console logs:
   - Look for `[REGISTER] User saved successfully:`
   - Look for `[ISSUE CREATE] Issue saved successfully:`
   - These logs show the database and collection being used

4. ✅ Refresh your MongoDB viewer:
   - In MongoDB Compass: Click the refresh button
   - In mongosh: Re-run the query

### Issue: Data appears in different database

**Solution:**
- Check your `.env` file for `MONGO_URI`
- The database name is the last part of the connection string
- Example: `mongodb://127.0.0.1:27017/civic-app` → database is `civic-app`

### Issue: Collections don't exist

**Solution:**
- Collections are created automatically when first document is saved
- If collections don't exist, no data has been saved yet
- Check backend logs for errors during save operations

## Verify Data is Being Saved

1. **Check backend console** when you:
   - Register a user
   - Submit an issue
   - Update an issue status

2. **Look for log messages like:**
   ```
   [REGISTER] User saved successfully:
     - ID: 507f1f77bcf86cd799439011
     - Email: user@gmail.com
     - Database: civic-app
     - Collection: users
   ```

3. **If you see these logs**, data IS being saved
   - The issue is likely with your MongoDB viewer
   - Try refreshing or reconnecting

## Test Connection

Run this in your backend terminal:
```bash
node -e "const mongoose = require('mongoose'); mongoose.connect('mongodb://127.0.0.1:27017/civic-app').then(() => { console.log('Connected to:', mongoose.connection.name); mongoose.connection.db.listCollections().toArray().then(cols => { console.log('Collections:', cols.map(c => c.name)); process.exit(0); }); });"
```

This will show:
- Database name
- All collections in the database


