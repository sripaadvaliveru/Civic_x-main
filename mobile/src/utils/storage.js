import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

// Web-compatible storage utility
// Uses localStorage on web, SecureStore on native platforms

export async function setItem(key, value) {
  try {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  } catch (error) {
    console.warn(`Error setting item ${key}:`, error);
    throw error;
  }
}

export async function getItem(key) {
  try {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    } else {
      return await SecureStore.getItemAsync(key);
    }
  } catch (error) {
    console.warn(`Error getting item ${key}:`, error);
    return null;
  }
}

export async function removeItem(key) {
  try {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  } catch (error) {
    console.warn(`Error removing item ${key}:`, error);
  }
}

