import * as Device from 'expo-device';
import * as Location from 'expo-location';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import api from '../api/api';
import { getItem, setItem } from './storage';

/**
 * Device Verification Utility
 * Handles device registration and verification for issue reporting
 */

// Storage keys
const DEVICE_ID_KEY = 'device_id';
const DEVICE_REGISTERED_KEY = 'device_registered';

/**
 * Generate a unique device ID
 * Uses expo device ID if available, otherwise generates UUID
 */
export async function getDeviceId() {
    try {
        // Check if we already have a stored device ID
        let deviceId = await getItem(DEVICE_ID_KEY);

        if (!deviceId) {
            // Try to get device UUID
            if (Device.osBuildId) {
                deviceId = `${Platform.OS}-${Device.osBuildId}`;
            } else {
                // Fallback to generating a UUID
                deviceId = `${Platform.OS}-${generateUUID()}`;
            }

            // Store it for future use
            await setItem(DEVICE_ID_KEY, deviceId);
        }

        return deviceId;
    } catch (error) {
        console.error('Error getting device ID:', error);
        // Fallback UUID
        return `${Platform.OS}-${generateUUID()}`;
    }
}

/**
 * Generate a simple UUID
 */
function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

/**
 * Collect device fingerprint data
 */
export async function getDeviceFingerprint() {
    try {
        const fingerprint = {
            os: Platform.OS,
            version: Platform.Version,
            model: Device.modelName || Device.deviceName || 'Unknown',
            manufacturer: Device.manufacturer || 'Unknown',
            brand: Device.brand || 'Unknown',
            osName: Device.osName || Platform.OS,
            osVersion: Device.osVersion || String(Platform.Version),
            deviceYearClass: Device.deviceYearClass,
            isDevice: Device.isDevice,
            designName: Device.designName,
            productName: Device.productName
        };

        return fingerprint;
    } catch (error) {
        console.error('Error getting device fingerprint:', error);
        return {
            os: Platform.OS,
            version: String(Platform.Version),
            model: 'Unknown'
        };
    }
}

/**
 * Get device metadata
 */
export async function getDeviceMetadata() {
    try {
        return {
            os: Platform.OS,
            os_version: Device.osVersion || String(Platform.Version),
            app_version: Constants.expoConfig?.version || '1.0.0',
            manufacturer: Device.manufacturer || 'Unknown',
            model: Device.modelName || Device.deviceName || 'Unknown',
            screen_resolution: `${Constants.deviceName || 'Unknown'}`,
            user_agent: Constants.systemFonts?.join(',') || 'Unknown'
        };
    } catch (error) {
        console.error('Error getting device metadata:', error);
        return {
            os: Platform.OS,
            os_version: String(Platform.Version),
            app_version: '1.0.0',
            manufacturer: 'Unknown',
            model: 'Unknown'
        };
    }
}

/**
 * Get current GPS location
 */
export async function getCurrentLocation() {
    try {
        // Request permission
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
            console.warn('Location permission not granted');
            return null;
        }

        // Get current position
        const location = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
            timeout: 10000
        });

        return {
            lat: location.coords.latitude,
            lon: location.coords.longitude
        };
    } catch (error) {
        console.error('Error getting location:', error);
        return null;
    }
}

/**
 * Register device with backend
 */
export async function registerDevice() {
    try {
        console.log('[DeviceVerification] Starting device registration...');

        // Check if already registered
        const isRegistered = await getItem(DEVICE_REGISTERED_KEY);
        if (isRegistered === 'true') {
            console.log('[DeviceVerification] Device already registered');
            return { success: true, alreadyRegistered: true };
        }

        // Collect device info
        const deviceId = await getDeviceId();
        const fingerprint = await getDeviceFingerprint();
        const metadata = await getDeviceMetadata();
        const location = await getCurrentLocation();

        if (!location) {
            console.warn('[DeviceVerification] Could not get location, registration skipped');
            return { success: false, error: 'Location permission required' };
        }

        // Send registration request
        const response = await api.post('/v1/device/register', {
            device_id: deviceId,
            device_fingerprint: fingerprint,
            gps_location: location,
            device_metadata: metadata
        });

        if (response.data.success) {
            // Mark as registered
            await setItem(DEVICE_REGISTERED_KEY, 'true');
            console.log('[DeviceVerification] Device registered successfully:', response.data.data);
            return { success: true, data: response.data.data };
        } else {
            console.error('[DeviceVerification] Registration failed:', response.data);
            return { success: false, error: response.data.message };
        }
    } catch (error) {
        console.error('[DeviceVerification] Registration error:', error);

        // If device already registered error, mark it as registered
        if (error.response?.status === 409) {
            await setItem(DEVICE_REGISTERED_KEY, 'true');
            return { success: true, alreadyRegistered: true };
        }

        return { success: false, error: error.message };
    }
}

/**
 * Get device verification payload for issue submission
 */
export async function getDeviceVerificationPayload() {
    try {
        const deviceId = await getDeviceId();
        const location = await getCurrentLocation();

        return {
            device_id: deviceId,
            gps_location: location,
            timestamp: Date.now()
        };
    } catch (error) {
        console.error('[DeviceVerification] Error creating payload:', error);
        return null;
    }
}

/**
 * Check device status
 */
export async function checkDeviceStatus() {
    try {
        const deviceId = await getDeviceId();
        const response = await api.get(`/v1/device/status?device_id=${deviceId}`);

        if (response.data.success) {
            return response.data.data;
        }

        return null;
    } catch (error) {
        console.error('[DeviceVerification] Error checking status:', error);
        return null;
    }
}

/**
 * Verify OTP
 */
export async function verifyOTP(otpCode) {
    try {
        const deviceId = await getDeviceId();
        const response = await api.post('/v1/device/verify-otp', {
            device_id: deviceId,
            otp_code: otpCode
        });

        return response.data;
    } catch (error) {
        console.error('[DeviceVerification] OTP verification error:', error);
        throw error;
    }
}

/**
 * Handle device verification error
 * Returns information about what the user should do
 */
export function handleVerificationError(error) {
    if (error.response?.data) {
        const data = error.response.data;

        if (data.error_code === 'DEVICE_NOT_REGISTERED') {
            return {
                type: 'not_registered',
                message: 'Device not registered. Please restart the app.',
                action: 'restart'
            };
        }

        if (data.error_code === 'VERIFICATION_REQUIRED' || data.requires_otp) {
            return {
                type: 'otp_required',
                message: data.message || 'Verification required. Please check your email for OTP.',
                action: 'show_otp_input',
                flags: data.flags,
                risk_score: data.risk_score
            };
        }

        if (data.error_code === 'DEVICE_BLOCKED') {
            return {
                type: 'blocked',
                message: data.message || 'Device blocked. Please contact support.',
                action: 'contact_support'
            };
        }
    }

    return {
        type: 'unknown',
        message: 'Verification failed. Please try again.',
        action: 'retry'
    };
}

/**
 * Reset device registration (for testing or troubleshooting)
 */
export async function resetDeviceRegistration() {
    try {
        await setItem(DEVICE_REGISTERED_KEY, 'false');
        console.log('[DeviceVerification] Device registration reset');
        return true;
    } catch (error) {
        console.error('[DeviceVerification] Error resetting registration:', error);
        return false;
    }
}
