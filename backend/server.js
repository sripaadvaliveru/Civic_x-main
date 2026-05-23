const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const dotenv = require("dotenv");
const https = require("https");
dotenv.config();

// Get current IP address for better error messages
let currentIP = "unknown";
(async () => {
  try {
    const response = await new Promise((resolve, reject) => {
      https.get("https://api.ipify.org", { timeout: 3000 }, (res) => {
        let data = "";
        res.on("data", (chunk) => { data += chunk; });
        res.on("end", () => resolve(data));
      }).on("error", reject);
    });
    currentIP = response.trim();
  } catch (err) {
    // Ignore IP detection errors
  }
})();

// Get MongoDB URI from environment
let uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/civic";

// Clean up the URI - remove quotes if present
if (uri.startsWith('"') && uri.endsWith('"')) {
  uri = uri.slice(1, -1);
}
if (uri.startsWith("'") && uri.endsWith("'")) {
  uri = uri.slice(1, -1);
}

// Check for password placeholder
if (uri.includes('<db_password>') || uri.includes('<password>')) {
  console.error('\n❌ ERROR: MongoDB password placeholder detected!');
  console.error('   Your .env file has <db_password> or <password> which needs to be replaced.');
  console.error('\n🔧 SOLUTION:');
  console.error('   1. Open backend/.env file');
  console.error('   2. Find the line: MONGO_URI="mongodb+srv://..."');
  console.error('   3. Replace <db_password> or <password> with your actual MongoDB Atlas password');
  console.error('   4. Example: MONGO_URI="mongodb+srv://username:YOUR_ACTUAL_PASSWORD@cluster.mongodb.net/civic"');
  console.error('\n   OR get your connection string from MongoDB Atlas:');
  console.error('   1. Go to https://cloud.mongodb.com/');
  console.error('   2. Click "Connect" on your cluster');
  console.error('   3. Choose "Connect your application"');
  console.error('   4. Copy the connection string');
  console.error('   5. Replace <password> with your database user password');
  console.error('   6. Add database name at the end: /civic-app\n');
  process.exit(1);
}

// For MongoDB Atlas, ensure database name is included and fix connection string
if (uri.includes('mongodb+srv://') || (uri.includes('mongodb://') && uri.includes('mongodb.net'))) {
  // Extract and URL-encode password if needed
  try {
    const urlMatch = uri.match(/mongodb\+srv:\/\/([^:]+):([^@]+)@(.+)/);
    if (urlMatch) {
      const username = urlMatch[1];
      let password = urlMatch[2];
      const host = urlMatch[3];

      // Check if password needs URL encoding (contains special characters not already encoded)
      if (password && !password.includes('%')) {
        // Only encode if it's not already encoded
        const needsEncoding = /[^a-zA-Z0-9\-._~]/.test(password);
        if (needsEncoding) {
          password = encodeURIComponent(password);
          console.log('🔐 Password contains special characters - URL encoding applied');
        }
      }

      // Reconstruct URI with encoded password
      uri = `mongodb+srv://${username}:${password}@${host}`;
    }
  } catch (err) {
    console.warn('⚠️  Could not parse/encode MongoDB URI, using as-is:', err.message);
  }

  // Check if database name is missing (URI doesn't end with a database name)
  const uriWithoutParams = uri.split('?')[0];
  if (!uriWithoutParams.match(/\/[^\/]+$/)) {
    // Add database name if not present
    if (uri.includes('?')) {
      uri = uri.replace('?', '/civic?');
    } else {
      uri = uri + (uri.endsWith('/') ? '' : '/') + 'civic';
    }
  }

  // Ensure retryWrites is enabled for Atlas
  if (!uri.includes('retryWrites')) {
    uri += (uri.includes('?') ? '&' : '?') + 'retryWrites=true&w=majority';
  }
}

const app = express();
const server = http.createServer(app);
let currentPort = parseInt(process.env.PORT, 10) || 4000;

// CORS
app.use(cors());
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true }));

// --------------------------
// CONNECT TO MONGODB WITH RETRY LOGIC
// --------------------------
const connectWithRetry = async (maxRetries = Infinity, retryDelay = 10000) => {
  const connectionOptions = {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 30000,
    maxPoolSize: 10,
    minPoolSize: 1,
    maxIdleTimeMS: 30000,
    heartbeatFrequencyMS: 10000,
    retryWrites: true,
    w: 'majority',
  };

  let attempt = 0;
  let isConnected = false;

  const attemptConnection = async () => {
    while (!isConnected) {
      attempt++;
      try {
        // Close existing connection if any
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close();
        }

        console.log(`\n🔄 Attempting to connect to MongoDB Atlas... (Attempt ${attempt})`);
        console.log(`   Connection string: ${uri.replace(/\/\/.*@/, '//***:***@')}`);

        await mongoose.connect(uri, connectionOptions);

        isConnected = true;
        console.log("\n✅ MongoDB Connected Successfully!");
        console.log(`📊 Database: ${mongoose.connection.name}`);
        console.log(`🔗 Connection String: ${uri.replace(/\/\/.*@/, '//***:***@')}`);
        console.log(`📦 Collections: users, issues`);
        console.log(`\n💡 To view data in MongoDB:`);
        console.log(`   - Database name: ${mongoose.connection.name}`);
        console.log(`   - Collections: users, issues`);
        console.log(`   - Use MongoDB Compass or mongosh to view data\n`);

        // Set up connection event handlers
        mongoose.connection.on('error', (err) => {
          console.error('❌ MongoDB connection error:', err.message);
          isConnected = false;
          // Retry after error
          setTimeout(attemptConnection, retryDelay);
        });

        mongoose.connection.on('disconnected', () => {
          console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
          isConnected = false;
          setTimeout(attemptConnection, retryDelay);
        });

        return; // Successfully connected
      } catch (err) {
        const isIPError = err.message.includes("IP") || err.message.includes("whitelist");
        const isAuthError = err.message.includes("authentication") || err.message.includes("bad auth") || err.message.includes("Authentication failed");

        if (isIPError) {
          console.error(`\n❌ MongoDB Connection Error (Attempt ${attempt}):`);
          console.error(`   ${err.message}`);
          console.error(`\n🔧 IP Whitelisting Required:`);
          console.error(`   Your current IP address: ${currentIP !== "unknown" ? currentIP : "Check at https://whatismyipaddress.com/"}`);
          console.error(`\n   Steps to whitelist:`);
          console.error(`   1. Go to MongoDB Atlas: https://cloud.mongodb.com/`);
          console.error(`   2. Navigate to: Network Access → Add IP Address`);
          if (currentIP !== "unknown") {
            console.error(`   3. Click 'Add Current IP Address' (or manually add: ${currentIP})`);
          } else {
            console.error(`   3. Click 'Add Current IP Address' or add 0.0.0.0/0 (allow all IPs - for development only)`);
          }
          console.error(`   4. Wait 1-2 minutes for changes to take effect`);
          console.error(`\n⏳ Retrying in ${retryDelay / 1000} seconds... (Will keep retrying until IP is whitelisted)`);
        } else if (isAuthError) {
          console.error(`\n❌ MongoDB Authentication Error (Attempt ${attempt}):`);
          console.error(`   ${err.message}`);
          console.error(`\n🔧 SOLUTION: Check your MongoDB credentials`);
          console.error(`   1. Open backend/.env file`);
          console.error(`   2. Check MONGO_URI line`);
          console.error(`   3. Verify username and password are correct`);
          console.error(`   4. If password has special characters, URL encode them`);
          console.error(`\n   To reset password in MongoDB Atlas:`);
          console.error(`   1. Go to: https://cloud.mongodb.com/ → Database Access`);
          console.error(`   2. Find your user and click 'Edit'`);
          console.error(`   3. Click 'Edit Password' and set a new password`);
          console.error(`   4. Update MONGO_URI in .env with the new password`);
          console.error(`\n⏳ Retrying in ${retryDelay / 1000} seconds...`);
        } else if (err.message.includes("ENOTFOUND") || err.message.includes("getaddrinfo")) {
          console.error(`\n❌ MongoDB Connection Error (Attempt ${attempt}):`);
          console.error(`   ${err.message}`);
          console.error(`\n🔧 SOLUTION: Check your MongoDB connection string`);
          console.error(`   Verify MONGO_URI in .env file is correct`);
          console.error(`\n⏳ Retrying in ${retryDelay / 1000} seconds...`);
        } else {
          console.error(`\n❌ MongoDB Connection Error (Attempt ${attempt}):`);
          console.error(`   ${err.message}`);
          console.error(`\n⏳ Retrying in ${retryDelay / 1000} seconds...`);
        }

        // Always retry - don't give up
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      }
    }
  };

  // Start connection attempts
  attemptConnection();
};

// Start connection with retry (will retry indefinitely until connected)
connectWithRetry();

// --------------------------
// SOCKET.IO (optional for updates)
// --------------------------
const { Server } = require("socket.io");

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

io.on("connection", (socket) => {
  console.log("🔌 User connected:", socket.id);

  socket.on("register-user", (userId) => {
    if (!userId) return;
    socket.join(`user:${userId}`);
    console.log(`👤 Socket ${socket.id} registered for user ${userId}`);
  });

  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);
  });
});

// attach io to req for routes if needed
app.use((req, res, next) => {
  req.io = io;
  next();
});

// --------------------------
// ROUTES
// --------------------------
app.get("/", (req, res) => {
  res.send("🚀 Civic Backend Running Successfully");
});

// Test endpoint to check MongoDB data
app.get("/api/test-db", async (req, res) => {
  try {
    const User = require("./models/User");
    const Issue = require("./models/Issue");

    const userCount = await User.countDocuments();
    const issueCount = await Issue.countDocuments();

    const latestUser = await User.findOne().sort({ createdAt: -1 });
    const latestIssue = await Issue.findOne().sort({ createdAt: -1 });

    res.json({
      database: mongoose.connection.name,
      connection: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      collections: {
        users: {
          count: userCount,
          latest: latestUser ? {
            id: latestUser._id,
            email: latestUser.email,
            name: latestUser.name,
            createdAt: latestUser.createdAt
          } : null
        },
        issues: {
          count: issueCount,
          latest: latestIssue ? {
            id: latestIssue._id,
            category: latestIssue.category,
            description: latestIssue.description?.substring(0, 50),
            createdAt: latestIssue.createdAt
          } : null
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.use("/api/auth", require("./routes/auth"));
app.use("/api/issues", require("./routes/issues"));
app.use("/api/routes", require("./routes/routes"));

// API v1 Routes (Enhanced version with standardized responses)
// Device verification routes
app.use("/api/v1/device", require("./routes/api/v1/device"));
// Temporarily disabled - uncomment after fixing module paths
// app.use("/api/v1", require("./routes/api/v1"));

// --------------------------
// START SERVER
// --------------------------
const startServer = (port) => {
  server.listen(port, () => {
    currentPort = port;
    console.log(`🚀 Server running on port ${port}`);
  });
};

const handleServerError = (err) => {
  if (err.code === "EADDRINUSE") {
    console.warn(
      `⚠️  Port ${currentPort} is busy. ${process.env.PORT
        ? "Set PORT to another value or stop the other process."
        : "Attempting the next available port..."
      }`
    );

    if (process.env.PORT) {
      process.exit(1);
    } else {
      const nextPort = currentPort + 1;
      setTimeout(() => startServer(nextPort), 500);
    }
  } else {
    throw err;
  }
};

server.on("error", handleServerError);
startServer(currentPort);
