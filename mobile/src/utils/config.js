import { setItem, getItem, removeItem } from './storage';

const API_URL_KEY = 'api_base_url';

export async function getApiUrl() {
  try {
    const stored = await getItem(API_URL_KEY);
    return stored || null;
  } catch (error) {
    console.warn('Error loading API URL:', error);
    return null;
  }
}

export async function saveApiUrl(url) {
  try {
    if (url) {
      // Ensure URL ends with /api
      let cleanUrl = url.trim();
      if (!cleanUrl.endsWith('/api')) {
        cleanUrl = cleanUrl.replace(/\/$/, '') + '/api';
      }
      await setItem(API_URL_KEY, cleanUrl);
      return cleanUrl;
    } else {
      await removeItem(API_URL_KEY);
      return null;
    }
  } catch (error) {
    console.warn('Error saving API URL:', error);
    throw error;
  }
}

export async function clearApiUrl() {
  try {
    await removeItem(API_URL_KEY);
  } catch (error) {
    console.warn('Error clearing API URL:', error);
  }
}

