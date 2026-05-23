const { sendMail, isSmtpConfigured } = require('./config/mailer');
require('dotenv').config();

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

async function testEmail() {
    console.log('\n' + '='.repeat(60));
    log('📧 EMAIL CONFIGURATION TEST', 'cyan');
    console.log('='.repeat(60) + '\n');

    // Check configuration
    log('Checking SMTP configuration...', 'yellow');
    console.log('');

    if (!isSmtpConfigured) {
        log('❌ SMTP NOT CONFIGURED', 'red');
        console.log('');
        log('Missing environment variables:', 'yellow');
        console.log('  - SMTP_HOST:', process.env.SMTP_HOST || '❌ NOT SET');
        console.log('  - SMTP_PORT:', process.env.SMTP_PORT || '❌ NOT SET');
        console.log('  - SMTP_USER:', process.env.SMTP_USER || '❌ NOT SET');
        console.log('  - SMTP_PASS:', process.env.SMTP_PASS ? '✅ SET' : '❌ NOT SET');
        console.log('');
        log('📖 Read EMAIL_SETUP_GUIDE.md for instructions', 'cyan');
        process.exit(1);
    }

    log('✅ SMTP Configuration Found:', 'green');
    console.log('  - Host:', process.env.SMTP_HOST);
    console.log('  - Port:', process.env.SMTP_PORT);
    console.log('  - User:', process.env.SMTP_USER);
    console.log('  - Pass:', '***' + process.env.SMTP_PASS?.slice(-4));
    console.log('  - From:', process.env.SMTP_FROM || 'Default');
    console.log('');

    // Ask for recipient email
    const readline = require('readline').createInterface({
        input: process.stdin,
        output: process.stdout
    });

    readline.question('Enter email address to send test to (or press Enter to use SMTP_USER): ', async (email) => {
        const recipient = email.trim() || process.env.SMTP_USER;

        console.log('');
        log(`📤 Sending test email to: ${recipient}`, 'yellow');
        console.log('');

        try {
            const result = await sendMail({
                to: recipient,
                subject: '✅ Test Email from Civic Connect',
                html: `
          <h2>🎉 Email Configuration Success!</h2>
          <p>This is a test email from your Civic Connect backend.</p>
          <p><strong>Your email configuration is working correctly!</strong></p>
          <hr>
          <p>Details:</p>
          <ul>
            <li>SMTP Host: ${process.env.SMTP_HOST}</li>
            <li>SMTP User: ${process.env.SMTP_USER}</li>
            <li>Timestamp: ${new Date().toLocaleString()}</li>
          </ul>
          <p>You can now receive OTP emails for login and issue notifications.</p>
          <br>
          <p style="color: #666; font-size: 12px;">
            This is an automated test email. If you receive this, your email setup is complete!
          </p>
        `
            });

            if (result) {
                console.log('');
                log('✅ SUCCESS! Email sent successfully!', 'green');
                log(`📬 Check inbox (and spam folder) of: ${recipient}`, 'cyan');
                console.log('');
                log('Email Configuration is WORKING! ✅', 'green');
            } else {
                console.log('');
                log('❌ Email send FAILED', 'red');
                log('Check the error message above for details', 'yellow');
                log('', 'yellow');
                log('Common issues:', 'yellow');
                log('  1. Wrong App Password (must be 16 chars, no spaces)', 'yellow');
                log('  2. 2-Step Verification not enabled', 'yellow');
                log('  3. Wrong email address in SMTP_USER', 'yellow');
                log('', 'yellow');
                log('📖 See EMAIL_SETUP_GUIDE.md for help', 'cyan');
            }
        } catch (error) {
            console.log('');
            log('❌ ERROR:', 'red');
            console.error(error.message);
            log('', 'yellow');
            log('📖 See EMAIL_SETUP_GUIDE.md for troubleshooting', 'cyan');
        }

        readline.close();
        process.exit(0);
    });
}

testEmail();
