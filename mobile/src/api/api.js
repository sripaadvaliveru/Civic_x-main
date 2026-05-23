import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getApiUrl } from '../utils/config';
import { getItem, setItem, removeItem } from '../utils/storage';

const getFallbackBaseUrl = () => {
  if (__DEV__) {
    if (Platform.OS === 'web') {
      return 'http://localhost:4000/api';
    }
    return Platform.OS === 'ios'
      ? 'http://localhost:4000/api'
      : 'http://10.0.2.2:4000/api';
  }
  return 'http://YOUR_BACKEND_IP:4000/api';
};

const resolveLocalNetworkHost = () => {
  try {
    const host =
      Constants?.expoGoConfig?.debuggerHost ??
      Constants?.expoConfig?.hostUri ??
      Constants?.manifest?.debuggerHost ??
      '';

    if (!host) {
      // Fallback to known PC IP
      console.log('[api] Using fallback PC IP: 172.20.10.10');
      return 'http://172.20.10.10:4000/api';
    }
    const hostAddress = host.split(':')[0];
    if (!hostAddress) return 'http://172.20.10.10:4000/api';
    return `http://${hostAddress}:4000/api`;
  } catch (error) {
    console.warn('Error resolving local network host:', error);
    return 'http://172.20.10.10:4000/api';
  }
};

let currentBaseUrl = null;
let token = null;

export async function getBaseUrl() {
  // Check stored URL first
  const storedUrl = await getApiUrl();
  if (storedUrl) {
    currentBaseUrl = storedUrl;
    return storedUrl;
  }

  // Fallback to environment or auto-detection
  const explicitEnvUrl = process.env.EXPO_PUBLIC_API_URL;
  const dynamicLocalUrl = resolveLocalNetworkHost();
  const fallback = explicitEnvUrl || dynamicLocalUrl || getFallbackBaseUrl();

  currentBaseUrl = fallback;
  return fallback;
}

export async function setToken(t) {
  token = t;
  if (t) await setItem('userToken', t);
  else await removeItem('userToken');
}

export async function loadToken() {
  if (!token) token = await getItem('userToken');
  return token;
}

// Initialize base URL
getBaseUrl().then(url => {
  if (__DEV__) {
    console.log(`[api] Using base URL: ${url}`);
  }
});

const client = axios.create({
  timeout: 60000, // 60 seconds for image uploads
});

// Update base URL dynamically
export async function updateBaseUrl() {
  const url = await getBaseUrl();
  client.defaults.baseURL = url;
  currentBaseUrl = url;
  if (__DEV__) {
    console.log(`[api] Updated base URL: ${url}`);
  }
}

// Initialize on load
updateBaseUrl();

client.interceptors.request.use(async (config) => {
  if (!config.headers) config.headers = {};

  // Ensure base URL is set
  if (!config.baseURL) {
    const url = await getBaseUrl();
    config.baseURL = url;
  }

  const t = await loadToken();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
}, (error) => {
  console.error('[api] Request error:', error);
  return Promise.reject(error);
});

// Response interceptor for better error handling
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error
      console.error('[api] Response error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('[api] No response:', error.request);
    } else {
      // Error setting up request
      console.error('[api] Request setup error:', error.message);
    }
    return Promise.reject(error);
  }
);

export async function getCurrentApiUrl() {
  return currentBaseUrl || await getBaseUrl();
}

export default client;
