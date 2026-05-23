// Quick test to see what's failing
const axios = require('axios');

async function testIssueCreation() {
    console.log('🧪 Testing Issue Creation...\n');

    const testData = {
        description: 'Test issue from diagnostic script',
        category: 'Roads',
        priority: 'Medium',
        latitude: '12.9716',
        longitude: '77.5946'
    };

    // Test WITHOUT device verification first
    console.log('Test 1: Without device verification...');
    try {
        const response = await axios.post('http://localhost:4000/api/issues/create', testData, {
            headers: {
                'Authorization': 'Bearer YOUR_TOKEN_HERE',
                'Content-Type': 'application/json'
            }
        });
        console.log('✅ SUCCESS without device verification');
        console.log('Response:', response.data);
    } catch (error) {
        console.log('❌ FAILED without device verification');
        console.log('Error:', error.response?.data || error.message);
    }

    console.log('\n---\n');

    // Test WITH device verification
    console.log('Test 2: With device verification...');
    const testDataWithDevice = {
        ...testData,
        deviceVerification: JSON.stringify({
            device_id: 'test-device-123',
            gps_location: { lat: 12.9716, lon: 77.5946 },
            timestamp: Date.now()
        })
    };

    try {
        const response = await axios.post('http://localhost:4000/api/issues/create', testDataWithDevice, {
            headers: {
                'Authorization': 'Bearer YOUR_TOKEN_HERE',
                'Content-Type': 'application/json'
            }
        });
        console.log('✅ SUCCESS with device verification');
        console.log('Response:', response.data);
    } catch (error) {
        console.log('❌ FAILED with device verification');
        console.log('Error:', error.response?.data || error.message);

        if (error.response?.data?.error_code === 'VPN_DETECTED') {
            console.log('\n🚫 VPN DETECTED!');
            console.log('This means:');
            console.log('  - Your IP is flagged as VPN/Proxy/Tor');
            console.log('  - ProxyCheck.io detected it');
            console.log('  - Issue submission is blocked');
            console.log('\nSolution: Disable VPN and try again');
        }
    }
}

testIssueCreation();
