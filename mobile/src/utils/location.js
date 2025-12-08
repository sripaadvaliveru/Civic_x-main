import { Platform } from 'react-native';
import * as Location from 'expo-location';

// Web-compatible location utility
async function getWebLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        let address = '';
        
        // Use Nominatim for reverse geocoding on web
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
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
          console.warn('Reverse geocode failed', geoError);
        }

        resolve({
          latitude,
          longitude,
          address,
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

export async function getCurrentLocationAsync() {
  try {
    // Use browser geolocation on web
    if (Platform.OS === 'web') {
      return await getWebLocation();
    }

    // Use expo-location on native platforms
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    let address = '';
    try {
      const geocode = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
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
      console.warn('Reverse geocode failed', geoError);
    }

    return {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
      address,
    };
  } catch (err) {
    console.warn('Location error', err);
    return null;
  }
}
