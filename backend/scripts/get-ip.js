/**
 * Helper script to get your current IP address for MongoDB Atlas whitelisting
 * Run: node scripts/get-ip.js
 */

const https = require('https');
const http = require('http');

function getPublicIP() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.ipify.org',
      port: 443,
      path: '/',
      method: 'GET',
      timeout: 5000
    };

    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        resolve(data.trim());
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    req.end();
  });
}

async function main() {
  try {
    console.log('\n🌐 Getting your current public IP address...\n');
    const ip = await getPublicIP();
    
    console.log('✅ Your current IP address is:');
    console.log(`   ${ip}\n`);
    console.log('📋 Steps to whitelist in MongoDB Atlas:');
    console.log('   1. Go to: https://cloud.mongodb.com/');
    console.log('   2. Click "Network Access" in the left sidebar');
    console.log('   3. Click "Add IP Address"');
    console.log('   4. Click "Add Current IP Address" (or manually enter the IP above)');
    console.log('   5. Click "Confirm"');
    console.log('   6. Wait 1-2 minutes for changes to take effect\n');
    console.log('💡 After whitelisting, restart your server and it will connect automatically.\n');
    
  } catch (error) {
    console.error('❌ Could not get IP address:', error.message);
    console.error('\n💡 You can manually check your IP at: https://whatismyipaddress.com/\n');
    process.exit(1);
  }
}

main();

