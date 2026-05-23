const axios = require('axios');
const { checkVPN, getIPGeolocation, hashIP } = require('./utils/deviceVerification');

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function header(message) {
    console.log('\n' + '='.repeat(70));
    log(message, 'cyan');
    console.log('='.repeat(70) + '\n');
}

async function testVPNDetection() {
    header('VPN/Proxy Detection Test');

    try {
        // Get current IP
        log('📍 Getting your current IP address...', 'yellow');
        const ipResponse = await axios.get('https://api.ipify.org?format=json');
        const currentIP = ipResponse.data.ip;

        log(`✅ Your IP: ${currentIP}`, 'green');
        console.log('');

        // Test IP Geolocation
        header('Test 1: IP Geolocation');
        log('Checking IP geolocation using ip-api.com...', 'yellow');

        const geoData = await getIPGeolocation(currentIP);

        if (geoData) {
            log('✅ Geolocation Retrieved:', 'green');
            log(`   Country: ${geoData.country}`, 'blue');
            log(`   Region: ${geoData.region}`, 'blue');
            log(`   City: ${geoData.city}`, 'blue');
            log(`   Coordinates: ${geoData.lat}, ${geoData.lon}`, 'blue');
            log(`   ISP: ${geoData.isp}`, 'blue');
            log(`   ASN: ${geoData.asn}`, 'blue');
            log(`   Timezone: ${geoData.timezone}`, 'blue');
        } else {
            log('❌ Could not get geolocation data', 'red');
        }

        console.log('');

        // Test VPN Detection
        header('Test 2: VPN/Proxy Detection');
        log('Checking VPN/Proxy status using ProxyCheck.io...', 'yellow');

        const vpnData = await checkVPN(currentIP);

        if (vpnData.checked) {
            log('✅ VPN Check Complete:', 'green');
            log(`   Is VPN: ${vpnData.is_vpn ? '⚠️  YES' : '✅ NO'}`, vpnData.is_vpn ? 'red' : 'green');
            log(`   Is Proxy: ${vpnData.is_proxy ? '⚠️  YES' : '✅ NO'}`, vpnData.is_proxy ? 'red' : 'green');
            log(`   Is Tor: ${vpnData.is_tor ? '⚠️  YES' : '✅ NO'}`, vpnData.is_tor ? 'red' : 'green');
            log(`   Risk Score: ${vpnData.risk_score}/100`, vpnData.risk_score > 50 ? 'red' : 'green');

            if (vpnData.provider) {
                log(`   Provider: ${vpnData.provider}`, 'yellow');
            }

            console.log('');

            // Summary
            if (vpnData.is_vpn || vpnData.is_proxy || vpnData.is_tor) {
                log('⚠️  WARNING: VPN/Proxy/Tor detected!', 'red');
                log('   Your requests from this IP will require OTP verification.', 'yellow');
            } else {
                log('✅ No VPN/Proxy detected. Connection appears legitimate.', 'green');
            }
        } else {
            log('⚠️  VPN check service unavailable or API error', 'yellow');
            if (vpnData.error) {
                log(`   Error: ${vpnData.error}`, 'red');
            }
        }

        console.log('');

        // Test IP Hashing
        header('Test 3: IP Hashing (Privacy)');
        log('Testing IP hashing for privacy protection...', 'yellow');

        const ipHash = hashIP(currentIP);
        log('✅ IP Hashed Successfully:', 'green');
        log(`   Original IP: ${currentIP}`, 'blue');
        log(`   Hashed IP: ${ipHash}`, 'blue');
        log('   (IPs are never stored in plain text)', 'yellow');

        console.log('');

        // Summary
        header('Test Summary');

        const tests = [
            { name: 'IP Geolocation', passed: geoData !== null },
            { name: 'VPN Detection', passed: vpnData.checked },
            { name: 'IP Hashing', passed: ipHash !== null }
        ];

        tests.forEach(test => {
            const status = test.passed ? '✅ PASS' : '❌ FAIL';
            const color = test.passed ? 'green' : 'red';
            log(`${status}: ${test.name}`, color);
        });

        const allPassed = tests.every(t => t.passed);
        console.log('');

        if (allPassed) {
            log('🎉 All VPN detection tests passed!', 'green');
        } else {
            log('⚠️  Some tests failed', 'yellow');
        }

        console.log('');
        header('How to Simulate Different Scenarios');
        log('1. ✅ Normal Connection (Current):', 'cyan');
        log('   - Run this test without VPN', 'blue');
        log('   - Should show no VPN detected', 'blue');
        console.log('');

        log('2. ⚠️  VPN Connection:', 'cyan');
        log('   - Connect to a VPN (ExpressVPN, NordVPN, etc.)', 'blue');
        log('   - Run this test again', 'blue');
        log('   - Should detect VPN and show high risk score', 'blue');
        console.log('');

        log('3. 🔒 Tor Browser:', 'cyan');
        log('   - Use Tor Browser', 'blue');
        log('   - Run this test', 'blue');
        log('   - Should detect Tor exit node', 'blue');
        console.log('');

        log('4. 🌐 Proxy Server:', 'cyan');
        log('   - Configure a proxy in your network settings', 'blue');
        log('   - Run this test', 'blue');
        log('   - Should detect proxy', 'blue');

        console.log('\n' + '='.repeat(70) + '\n');

    } catch (error) {
        console.error('');
        log('❌ Test failed with error:', 'red');
        console.error(error.message);
        console.error(error.stack);
    }
}

// Additional test for GPS-IP distance calculation
async function testDistanceCalculation() {
    header('Bonus Test: GPS vs IP Distance');

    try {
        const { calculateDistance } = require('./utils/deviceVerification');

        // Get IP geolocation
        const ipResponse = await axios.get('https://api.ipify.org?format=json');
        const currentIP = ipResponse.data.ip;
        const geoData = await getIPGeolocation(currentIP);

        if (!geoData) {
            log('❌ Could not get geolocation for distance test', 'red');
            return;
        }

        log(`Your IP Location: ${geoData.city}, ${geoData.country}`, 'cyan');
        log(`Coordinates: ${geoData.lat}, ${geoData.lon}`, 'blue');
        console.log('');

        // Test distances to various cities
        const testCities = [
            { name: 'Bangalore, India', lat: 12.9716, lon: 77.5946 },
            { name: 'Delhi, India', lat: 28.6139, lon: 77.2090 },
            { name: 'Mumbai, India', lat: 19.0760, lon: 72.8777 },
            { name: 'New York, USA', lat: 40.7128, lon: -74.0060 },
            { name: 'London, UK', lat: 51.5074, lon: -0.1278 }
        ];

        log('Distance calculations:', 'yellow');
        testCities.forEach(city => {
            const distance = calculateDistance(geoData.lat, geoData.lon, city.lat, city.lon);
            const emoji = distance < 50 ? '🟢' : distance < 200 ? '🟡' : '🔴';
            log(`${emoji} ${city.name}: ${distance.toFixed(0)} km`, 'blue');
        });

        console.log('');
        log('Risk Thresholds:', 'cyan');
        log('🟢 < 50 km: Same city (Low risk)', 'green');
        log('🟡 50-200 km: Same region (Medium risk)', 'yellow');
        log('🔴 > 200 km: Different region (High risk)', 'red');

    } catch (error) {
        log('❌ Distance test failed:', 'red');
        console.error(error.message);
    }
}

// Run all tests
async function runAllTests() {
    console.log('\n');
    log('╔═══════════════════════════════════════════════════════════════════╗', 'magenta');
    log('║       VPN Detection & Security Verification Test Suite           ║', 'magenta');
    log('╚═══════════════════════════════════════════════════════════════════╝', 'magenta');
    console.log('');

    await testVPNDetection();
    await testDistanceCalculation();

    log('✨ Test suite complete! ✨\n', 'green');
}

runAllTests().catch(error => {
    console.error('\n❌ Test suite failed:');
    console.error(error);
    process.exit(1);
});
