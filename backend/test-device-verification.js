const axios = require('axios');

const API_BASE = 'http://localhost:4000';

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function header(message) {
    console.log('\n' + '='.repeat(60));
    log(message, 'cyan');
    console.log('='.repeat(60) + '\n');
}

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Test configuration
const testConfig = {
    email: 'test@example.com',
    password: 'test123',
    device_id: `test-device-${Date.now()}`,
    device_fingerprint: {
        os: 'Android',
        version: '13',
        model: 'Test Device'
    },
    gps_location: {
        lat: 12.9716, // Bangalore
        lon: 77.5946
    }
};

let authToken = null;

async function test1_GetPublicIP() {
    header('TEST 1: Get Public IP');

    try {
        const response = await axios.get(`${API_BASE}/api/v1/device/ip`);

        if (response.data.success) {
            log('✅ PASS: Got public IP', 'green');
            log(`   IP: ${response.data.ip}`, 'blue');
            return true;
        } else {
            log('❌ FAIL: Response not successful', 'red');
            return false;
        }
    } catch (error) {
        log(`❌ FAIL: ${error.message}`, 'red');
        return false;
    }
}

async function test2_Login() {
    header('TEST 2: User Login');

    try {
        log(`Attempting login with: ${testConfig.email}`, 'yellow');

        const response = await axios.post(`${API_BASE}/api/auth/login`, {
            email: testConfig.email,
            password: testConfig.password
        });

        if (response.data.token) {
            authToken = response.data.token;
            log('✅ PASS: Login successful', 'green');
            log(`   Token: ${authToken.substring(0, 20)}...`, 'blue');
            return true;
        } else {
            log('❌ FAIL: No token in response', 'red');
            return false;
        }
    } catch (error) {
        if (error.response?.status === 401) {
            log('⚠️  WARNING: User not found or wrong password', 'yellow');
            log('   Creating test user...', 'yellow');
            return await createTestUser();
        } else {
            log(`❌ FAIL: ${error.message}`, 'red');
            console.error(error.response?.data);
            return false;
        }
    }
}

async function createTestUser() {
    try {
        const response = await axios.post(`${API_BASE}/api/auth/register`, {
            name: 'Test User',
            email: testConfig.email,
            password: testConfig.password,
            phone: '1234567890'
        });

        if (response.data.token) {
            authToken = response.data.token;
            log('✅ PASS: User created and logged in', 'green');
            return true;
        }
        return false;
    } catch (error) {
        log(`❌ FAIL: Could not create user - ${error.message}`, 'red');
        return false;
    }
}

async function test3_RegisterDevice() {
    header('TEST 3: Register Device');

    if (!authToken) {
        log('❌ FAIL: No auth token available', 'red');
        return false;
    }

    try {
        log(`Registering device: ${testConfig.device_id}`, 'yellow');

        const response = await axios.post(
            `${API_BASE}/api/v1/device/register`,
            {
                device_id: testConfig.device_id,
                device_fingerprint: testConfig.device_fingerprint,
                gps_location: testConfig.gps_location,
                device_metadata: {
                    os: 'Android',
                    os_version: '13.0',
                    app_version: '1.0.0',
                    manufacturer: 'Test',
                    model: 'TestDevice'
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data.success) {
            log('✅ PASS: Device registered successfully', 'green');
            log(`   Device ID: ${response.data.data.device_id}`, 'blue');
            log(`   Status: ${response.data.data.status}`, 'blue');
            log(`   Trust Level: ${response.data.data.trust_level}`, 'blue');
            return true;
        } else {
            log('❌ FAIL: Registration not successful', 'red');
            return false;
        }
    } catch (error) {
        log(`❌ FAIL: ${error.message}`, 'red');
        if (error.response?.data) {
            console.error(error.response.data);
        }
        return false;
    }
}

async function test4_CheckDeviceStatus() {
    header('TEST 4: Check Device Status');

    try {
        const response = await axios.get(
            `${API_BASE}/api/v1/device/status?device_id=${testConfig.device_id}`
        );

        if (response.data.success) {
            log('✅ PASS: Got device status', 'green');
            const data = response.data.data;
            log(`   Device ID: ${data.device_id}`, 'blue');
            log(`   Status: ${data.status}`, 'blue');
            log(`   Trust Level: ${data.trust_level}`, 'blue');
            log(`   Is Trusted: ${data.is_trusted}`, 'blue');
            log(`   Verification Failures: ${data.verification_failures}`, 'blue');
            log(`   Risk History:`, 'blue');
            log(`     - Total Attempts: ${data.risk_history.totalAttempts}`, 'blue');
            log(`     - Blocked: ${data.risk_history.blockedAttempts}`, 'blue');
            log(`     - Average Risk: ${data.risk_history.averageRiskScore}`, 'blue');
            return true;
        } else {
            log('❌ FAIL: Status check not successful', 'red');
            return false;
        }
    } catch (error) {
        log(`❌ FAIL: ${error.message}`, 'red');
        return false;
    }
}

async function test5_UnregisterDevice() {
    header('TEST 5: Unregister Device');

    if (!authToken) {
        log('❌ FAIL: No auth token available', 'red');
        return false;
    }

    try {
        const response = await axios.delete(
            `${API_BASE}/api/v1/device/unregister`,
            {
                headers: {
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json'
                },
                data: {
                    device_id: testConfig.device_id
                }
            }
        );

        if (response.data.success) {
            log('✅ PASS: Device unregistered successfully', 'green');
            return true;
        } else {
            log('❌ FAIL: Unregistration not successful', 'red');
            return false;
        }
    } catch (error) {
        log(`❌ FAIL: ${error.message}`, 'red');
        return false;
    }
}

async function test6_VerifyUnregistered() {
    header('TEST 6: Verify Device is Unregistered');

    try {
        const response = await axios.get(
            `${API_BASE}/api/v1/device/status?device_id=${testConfig.device_id}`
        );

        if (response.data.success === false && response.data.registered === false) {
            log('✅ PASS: Device properly unregistered', 'green');
            return true;
        } else {
            log('❌ FAIL: Device still appears to be registered', 'red');
            return false;
        }
    } catch (error) {
        if (error.response?.status === 404) {
            log('✅ PASS: Device not found (properly unregistered)', 'green');
            return true;
        }
        log(`❌ FAIL: ${error.message}`, 'red');
        return false;
    }
}

async function runAllTests() {
    console.log('\n');
    log('╔═══════════════════════════════════════════════════════════╗', 'cyan');
    log('║  Device Verification System - Automated Test Suite       ║', 'cyan');
    log('╚═══════════════════════════════════════════════════════════╝', 'cyan');

    const results = [];

    // Run tests
    results.push(await test1_GetPublicIP());
    await sleep(500);

    results.push(await test2_Login());
    await sleep(500);

    if (results[1]) { // Only continue if login succeeded
        results.push(await test3_RegisterDevice());
        await sleep(500);

        results.push(await test4_CheckDeviceStatus());
        await sleep(500);

        results.push(await test5_UnregisterDevice());
        await sleep(500);

        results.push(await test6_VerifyUnregistered());
    }

    // Summary
    header('TEST SUMMARY');

    const passed = results.filter(r => r === true).length;
    const total = results.length;
    const percentage = ((passed / total) * 100).toFixed(1);

    log(`Total Tests: ${total}`, 'blue');
    log(`Passed: ${passed}`, 'green');
    log(`Failed: ${total - passed}`, 'red');
    log(`Success Rate: ${percentage}%`, percentage === '100.0' ? 'green' : 'yellow');

    if (passed === total) {
        log('\n🎉 ALL TESTS PASSED! Device verification system is working correctly! 🎉\n', 'green');
    } else {
        log('\n⚠️  Some tests failed. Check the output above for details.\n', 'yellow');
    }

    console.log('='.repeat(60) + '\n');
}

// Handle errors
process.on('unhandledRejection', (error) => {
    log(`\n❌ Unhandled error: ${error.message}`, 'red');
    process.exit(1);
});

// Run tests
runAllTests().catch(error => {
    log(`\n❌ Test suite failed: ${error.message}`, 'red');
    process.exit(1);
});
