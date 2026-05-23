// Test IPQualityScore VPN Detection
require('dotenv').config();
const { checkVPN } = require('./utils/deviceVerification');

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testVPNDetection() {
    console.log('\n' + '='.repeat(60));
    log('🔍 IPQUALITYSCORE VPN DETECTION TEST', 'cyan');
    console.log('='.repeat(60) + '\n');

    // Test 1: Google DNS (should be clean)
    log('Test 1: Testing Google DNS (8.8.8.8) - Should be CLEAN', 'yellow');
    console.log('');

    try {
        const result1 = await checkVPN('8.8.8.8');

        console.log('Result:');
        console.log('  API Used:', result1.api_used);
        console.log('  Is VPN:', result1.is_vpn ? '❌ YES' : '✅ NO');
        console.log('  Is Proxy:', result1.is_proxy ? '❌ YES' : '✅ NO');
        console.log('  Is Tor:', result1.is_tor ? '❌ YES' : '✅ NO');
        console.log('  Risk Score:', result1.risk_score);
        console.log('  Confidence:', result1.confidence || 'N/A');
        console.log('  ISP:', result1.isp || result1.provider);
        console.log('  Country:', result1.country || 'N/A');
        console.log('  Connection Type:', result1.connection_type || 'N/A');

        if (result1.api_used === 'IPQualityScore') {
            log('\n✅ SUCCESS! IPQualityScore API is working!', 'green');
        } else if (result1.api_used === 'ProxyCheck') {
            log('\n⚠️  WARNING: Using ProxyCheck fallback. Check your IPQS_API_KEY', 'yellow');
        } else {
            log('\n❌ ERROR: No API working. Check your API keys', 'red');
        }

    } catch (error) {
        log('\n❌ ERROR:', 'red');
        console.error(error.message);
    }

    console.log('\n' + '='.repeat(60));

    // Test 2: Known VPN IP (optional - might not be flagged anymore)
    log('\nTest 2: Testing Known Corporate IP - May show VPN/Proxy', 'yellow');
    console.log('');

    try {
        const result2 = await checkVPN('104.28.18.209'); // Cloudflare IP

        console.log('Result:');
        console.log('  API Used:', result2.api_used);
        console.log('  Is VPN:', result2.is_vpn ? '⚠️  YES' : '✅ NO');
        console.log('  Is Proxy:', result2.is_proxy ? '⚠️  YES' : '✅ NO');
        console.log('  Is Tor:', result2.is_tor ? '⚠️  YES' : '✅ NO');
        console.log('  Risk Score:', result2.risk_score);
        console.log('  ISP:', result2.isp || result2.provider);
        console.log('  Connection Type:', result2.connection_type || 'N/A');

    } catch (error) {
        log('\n❌ ERROR:', 'red');
        console.error(error.message);
    }

    console.log('\n' + '='.repeat(60));
    log('\n✅ VPN Detection Test Complete!', 'green');
    console.log('');
    log('📊 Usage Info:', 'cyan');
    console.log('  - Free tier: 5,000 requests/month');
    console.log('  - Check usage: https://www.ipqualityscore.com/user/usage');
    console.log('  - API Docs: https://www.ipqualityscore.com/documentation/proxy-detection/overview');
    console.log('');

    process.exit(0);
}

testVPNDetection();
