/**
 * MongoDB Connection Test Script
 * This script tests the MongoDB Atlas connection and provides diagnostic information
 */

require("dotenv").config();
const mongoose = require("mongoose");
const https = require("https");

// Get MongoDB URI
let uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/civic";

// Clean up the URI - remove quotes if present
if (uri.startsWith('"') && uri.endsWith('"')) {
  uri = uri.slice(1, -1);
}
if (uri.startsWith("'") && uri.endsWith("'")) {
  uri = uri.slice(1, -1);
}

// Get current IP
async function getCurrentIP() {
  return new Promise((resolve) => {
    https.get("https://api.ipify.org", { timeout: 3000 }, (res) => {
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => resolve(data.trim()));
    }).on("error", () => resolve("unknown"));
  });
}

async function testConnection() {
  console.log("🔍 MongoDB Connection Diagnostic Tool\n");
  console.log("=" .repeat(50));
  
  // Get current IP
  console.log("\n📡 Getting your current IP address...");
  const currentIP = await getCurrentIP();
  console.log(`   Your IP: ${currentIP !== "unknown" ? currentIP : "Could not detect (check at https://whatismyipaddress.com/)"}`);
  
  // Check connection string
  console.log("\n🔗 Checking connection string...");
  console.log(`   URI: ${uri.replace(/\/\/.*@/, '//***:***@')}`);
  
  if (uri.includes('<password>') || uri.includes('<db_password>')) {
    console.error("\n❌ ERROR: Password placeholder found in connection string!");
    console.error("   Replace <password> or <db_password> with your actual password.");
    process.exit(1);
  }
  
  // Test connection
  console.log("\n🔄 Testing MongoDB connection...");
  console.log("   This may take up to 30 seconds...\n");
  
  const connectionOptions = {
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 30000,
  };
  
  try {
    await mongoose.connect(uri, connectionOptions);
    
    console.log("✅ SUCCESS! MongoDB connection established!");
    console.log(`\n📊 Connection Details:`);
    console.log(`   - Database: ${mongoose.connection.name}`);
    console.log(`   - Host: ${mongoose.connection.host}`);
    console.log(`   - Port: ${mongoose.connection.port}`);
    console.log(`   - Ready State: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
    
    // Test a simple query
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`\n📦 Collections found: ${collections.length}`);
    collections.forEach(col => {
      console.log(`   - ${col.name}`);
    });
    
    await mongoose.connection.close();
    console.log("\n✅ Connection test completed successfully!");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ CONNECTION FAILED!");
    console.error(`\n   Error: ${err.message}`);
    
    const isIPError = err.message.includes("IP") || err.message.includes("whitelist");
    const isAuthError = err.message.includes("authentication") || err.message.includes("bad auth") || err.message.includes("Authentication failed");
    
    if (isIPError) {
      console.error("\n🔧 SOLUTION: Whitelist your IP address");
      console.error("\n   Steps:");
      console.error("   1. Go to: https://cloud.mongodb.com/");
      console.error("   2. Click 'Network Access' in the left sidebar");
      console.error("   3. Click 'Add IP Address'");
      if (currentIP !== "unknown") {
        console.error(`   4. Click 'Add Current IP Address' (or enter: ${currentIP})`);
      } else {
        console.error("   4. Click 'Add Current IP Address'");
      }
      console.error("   5. Wait 1-2 minutes for changes to take effect");
      console.error("   6. Run this test again");
    } else if (isAuthError) {
      console.error("\n🔧 SOLUTION: Check your credentials");
      console.error("\n   Steps:");
      console.error("   1. Verify username and password in MONGO_URI");
      console.error("   2. If password has special characters, URL encode them");
      console.error("   3. To reset password:");
      console.error("      - Go to: https://cloud.mongodb.com/ → Database Access");
      console.error("      - Find your user → Edit → Edit Password");
      console.error("      - Update MONGO_URI in .env file");
    } else {
      console.error("\n🔧 SOLUTION: Check your connection string");
      console.error("   - Verify MONGO_URI in .env file is correct");
      console.error("   - Check if MongoDB Atlas cluster is running");
    }
    
    process.exit(1);
  }
}

// Run test
testConnection();

