import { Platform } from 'react-native';
import * as Location from 'expo-location';
import api from '../api/api';

/**
 * Start tracking a route
 */
export async function startRouteTracking(name, description, issueId) {
  try {
    // Get initial location
    const initialLocation = await getCurrentLocation();
    if (!initialLocation) {
      throw new Error('Unable to get current location');
    }

    const response = await api.post('/routes', {
      name: name || `Route ${new Date().toLocaleString()}`,
      description: description || '',
      issueId: issueId || null,
      initialLocation: {
        latitude: initialLocation.latitude,
        longitude: initialLocation.longitude,
        address: initialLocation.address || '',
        accuracy: initialLocation.accuracy || 0,
        speed: initialLocation.speed || 0,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error starting route tracking:', error);
    throw error;
  }
}

/**
 * Add a GPS point to an active route
 */
export async function addRoutePoint(routeId, location) {
  try {
    const response = await api.post(`/routes/${routeId}/points`, {
      latitude: location.latitude,
      longitude: location.longitude,
      accuracy: location.accuracy || 0,
      speed: location.speed || 0,
    });

    return response.data;
  } catch (error) {
    console.error('Error adding route point:', error);
    throw error;
  }
}

/**
 * Update route status
 */
export async function updateRouteStatus(routeId, status) {
  try {
    const response = await api.put(`/routes/${routeId}/status`, { status });
    return response.data;
  } catch (error) {
    console.error('Error updating route status:', error);
    throw error;
  }
}

/**
 * Get all routes for the current authority
 */
export async function getRoutes() {
  try {
    const response = await api.get('/routes');
    return response.data;
  } catch (error) {
    console.error('Error fetching routes:', error);
    throw error;
  }
}

/**
 * Get a specific route by ID
 */
export async function getRoute(routeId) {
  try {
    const response = await api.get(`/routes/${routeId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching route:', error);
    throw error;
  }
}

/**
 * Delete a route
 */
export async function deleteRoute(routeId) {
  try {
    const response = await api.delete(`/routes/${routeId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting route:', error);
    throw error;
  }
}

/**
 * Get current location with high accuracy
 */
async function getCurrentLocation() {
  try {
    if (Platform.OS === 'web') {
      return await getWebLocation();
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.BestForNavigation,
    });

    let address = '';
    try {
      const geocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        address = [
          place.name || place.street,
          place.district,
          place.city || place.subregion,
          place.region,
          place.postalCode,
        ]
          .filter(Boolean)
          .join(', ');
      }
    } catch (geoError) {
      console.warn('Reverse geocode failed:', geoError);
    }

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      address: address,
      accuracy: location.coords.accuracy || 0,
      speed: location.coords.speed || 0,
    };
  } catch (error) {
    console.error('Error getting location:', error);
    return null;
  }
}

/**
 * Web location helper
 */
function getWebLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        let address = '';

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'CivicConnectApp/1.0',
                'Accept': 'application/json',
              },
            }
          );
          const data = await response.json();
          if (data && data.address) {
            const addr = data.address;
            address = [
              addr.road || addr.house_number,
              addr.suburb || addr.neighbourhood,
              addr.city || addr.town || addr.village,
              addr.state,
              addr.postcode,
            ]
              .filter(Boolean)
              .join(', ');
          }
        } catch (geoError) {
          console.warn('Reverse geocode failed:', geoError);
        }

        resolve({
          latitude,
          longitude,
          address,
          accuracy: position.coords.accuracy || 0,
          speed: position.coords.speed || 0,
        });
      },
      (error) => {
        console.warn('Geolocation error:', error);
        resolve(null);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });
}

/**
 * Watch position for continuous tracking
 */
export function watchPosition(callback, errorCallback) {
  if (Platform.OS === 'web') {
    if (!navigator.geolocation) {
      errorCallback(new Error('Geolocation not supported'));
      return null;
    }

    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        let address = '';

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'CivicConnectApp/1.0',
                'Accept': 'application/json',
              },
            }
          );
          const data = await response.json();
          if (data && data.address) {
            const addr = data.address;
            address = [
              addr.road || addr.house_number,
              addr.suburb || addr.neighbourhood,
              addr.city || addr.town || addr.village,
              addr.state,
              addr.postcode,
            ]
              .filter(Boolean)
              .join(', ');
          }
        } catch (geoError) {
          console.warn('Reverse geocode failed:', geoError);
        }

        callback({
          latitude,
          longitude,
          address,
          accuracy: position.coords.accuracy || 0,
          speed: position.coords.speed || 0,
        });
      },
      errorCallback,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  } else {
    // Native platforms
    let watchSubscription = null;

    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status !== 'granted') {
        errorCallback(new Error('Location permission not granted'));
        return;
      }

      watchSubscription = Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        async (location) => {
          let address = '';
          try {
            const geocode = await Location.reverseGeocodeAsync({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });
            if (geocode && geocode.length > 0) {
              const place = geocode[0];
              address = [
                place.name || place.street,
                place.district,
                place.city || place.subregion,
                place.region,
                place.postalCode,
              ]
                .filter(Boolean)
                .join(', ');
            }
          } catch (geoError) {
            console.warn('Reverse geocode failed:', geoError);
          }

          callback({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            address,
            accuracy: location.coords.accuracy || 0,
            speed: location.coords.speed || 0,
          });
        }
      );
    });

    return () => {
      if (watchSubscription) {
        watchSubscription.remove();
      }
    };
  }
}

