import React, { useState, useRef, useCallback } from 'react';
import { View, Text, TextInput, Button, Image, ScrollView, Alert, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import api from '../api/api';
import { getCurrentLocationAsync } from '../utils/location';
import MenuBar from '../components/MenuBar';
import { clearToken, getUser } from '../utils/auth';
import { disconnectRealtime } from '../utils/realtime';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { getDeviceVerificationPayload, handleVerificationError } from '../utils/deviceVerification';

const categories = ['Roads', 'Water', 'Sanitation', 'Electricity', 'Other'];
const priorities = ['High', 'Medium', 'Low'];

export default function ReportScreen({ navigation }) {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [priority, setPriority] = useState('Medium');
  const [media, setMedia] = useState([]); // array of { uri, type, mimeType, name, file (web only) }
  const [location, setLocation] = useState(null);

  const [locationLoading, setLocationLoading] = useState(false);
  const [showCoordinatesInput, setShowCoordinatesInput] = useState(false);
  const [coordinatesInput, setCoordinatesInput] = useState('');
  const [userRole, setUserRole] = useState(null);
  const [recording, setRecording] = useState(null);
  const [sound, setSound] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [audioUri, setAudioUri] = useState(null);
  const [submitting, setSubmitting] = useState(false); // Loading state
  const fileInputRef = useRef(null);
  const alertShownRef = useRef(false); // Prevent duplicate success alerts
  const { t } = useLanguage();

  // Cleanup sound on unmount
  React.useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        const user = await getUser();
        setUserRole(user?.role || null);
      };
      loadUser();
    }, [])
  );

  const ensureMediaLibraryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('report.permissionNeeded'), t('report.allowMediaAccess'));
      return false;
    }
    return true;
  };

  const ensureCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('report.permissionNeeded'), t('report.allowCameraAccess'));
      return false;
    }
    return true;
  };

  const appendAsset = (asset) => {
    if (!asset?.uri && !asset?.file) return;
    const isVideo = asset.type === 'video';
    const fallbackExt = isVideo ? 'mp4' : 'jpg';
    const nameFromUri = asset.fileName || asset.uri?.split('/').pop() || asset.file?.name;
    const extension = nameFromUri?.split('.').pop() || fallbackExt;
    const mimeType =
      asset.mimeType ||
      asset.file?.type ||
      (isVideo ? 'video/mp4' : `image/${extension === 'jpg' ? 'jpeg' : extension}`);

    // Extract and store EXIF data if available
    let exifData = null;
    console.log('[EXIF DEBUG] Asset received:', { hasExif: !!asset.exif, isVideo });
    if (asset.exif && !isVideo) {
      console.log('[EXIF DEBUG] *** ALL EXIF KEYS:', Object.keys(asset.exif));
      console.log('[EXIF DEBUG] Raw EXIF data:', JSON.stringify(asset.exif, null, 2));
      exifData = {
        latitude: null,
        longitude: null,
        dateTaken: null,
        make: null,
        model: null
      };

      // GPS coordinates - try ALL possible formats
      console.log('[EXIF DEBUG] Checking GPS formats...');

      // Format 1: iOS {latitude: number, longitude: number} objects
      if (asset.exif.GPSLatitude && typeof asset.exif.GPSLatitude === 'object' && asset.exif.GPSLatitude.latitude) {
        exifData.latitude = asset.exif.GPSLatitude.latitude;
        console.log('[EXIF DEBUG] Found iPhone GPS.latitude object:', exifData.latitude);
      }
      if (asset.exif.GPSLongitude && typeof asset.exif.GPSLongitude === 'object' && asset.exif.GPSLongitude.longitude) {
        exifData.longitude = asset.exif.GPSLongitude.longitude;
        console.log('[EXIF DEBUG] Found iPhone GPS.longitude object:', exifData.longitude);
      }

      // Format 2: Direct decimal numbers (some phones)
      if (!exifData.latitude && typeof asset.exif.GPSLatitude === 'number') {
        exifData.latitude = asset.exif.GPSLatitude;
        console.log('[EXIF DEBUG] Found direct decimal latitude:', exifData.latitude);
      }
      if (!exifData.longitude && typeof asset.exif.GPSLongitude === 'number') {
        exifData.longitude = asset.exif.GPSLongitude;
        console.log('[EXIF DEBUG] Found direct decimal longitude:', exifData.longitude);
      }

      // Format 3: DMS array [degrees, minutes, seconds]
      if (!exifData.latitude && Array.isArray(asset.exif.GPSLatitude) && asset.exif.GPSLatitude.length === 3) {
        const latArray = asset.exif.GPSLatitude;
        const latRef = asset.exif.GPSLatitudeRef || 'N';
        exifData.latitude = latArray[0] + latArray[1] / 60 + latArray[2] / 3600;
        if (latRef === 'S') exifData.latitude = -exifData.latitude;
        console.log('[EXIF DEBUG] Converted DMS latitude:', exifData.latitude);
      }
      if (!exifData.longitude && Array.isArray(asset.exif.GPSLongitude) && asset.exif.GPSLongitude.length === 3) {
        const lngArray = asset.exif.GPSLongitude;
        const lngRef = asset.exif.GPSLongitudeRef || 'E';
        exifData.longitude = lngArray[0] + lngArray[1] / 60 + lngArray[2] / 3600;
        if (lngRef === 'W') exifData.longitude = -exifData.longitude;
        console.log('[EXIF DEBUG] Converted DMS longitude:', exifData.longitude);
      }

      console.log('[EXIF DEBUG] Final GPS:', { lat: exifData.latitude, lng: exifData.longitude });

      // Date taken - try multiple fields
      if (asset.exif.DateTimeOriginal) {
        exifData.dateTaken = asset.exif.DateTimeOriginal;
        console.log('[EXIF DEBUG] Date from DateTimeOriginal:', exifData.dateTaken);
      } else if (asset.exif.DateTime) {
        exifData.dateTaken = asset.exif.DateTime;
        console.log('[EXIF DEBUG] Date from DateTime:', exifData.dateTaken);
      } else if (asset.exif.DateTimeDigitized) {
        exifData.dateTaken = asset.exif.DateTimeDigitized;
        console.log('[EXIF DEBUG] Date from DateTimeDigitized:', exifData.dateTaken);
      } else if (asset.exif.GPSDateStamp) {
        // Some phones store date in GPS fields
        exifData.dateTaken = asset.exif.GPSDateStamp;
        console.log('[EXIF DEBUG] Date from GPSDateStamp:', exifData.dateTaken);
      }

      // Camera/Phone info
      exifData.make = asset.exif.Make || null;
      exifData.model = asset.exif.Model || null;
      console.log('[EXIF DEBUG] Camera info:', { make: exifData.make, model: exifData.model });
      console.log('[EXIF DEBUG] Final EXIF data:', exifData);
    } else {
      console.log('[EXIF DEBUG] No EXIF data available or is video');
    }

    setMedia((prev) => [
      ...prev,
      {
        uri: asset.uri || (asset.file ? URL.createObjectURL(asset.file) : null),
        type: isVideo ? 'video' : 'image',
        mimeType,
        name: nameFromUri || `media_${Date.now()}.${fallbackExt}`,
        file: asset.file || null, // Store File object for web
        exif: exifData, // Store EXIF data
      },
    ]);
  };

  // Web-compatible file picker
  const handleWebFilePick = (accept = 'image/*,video/*') => {
    if (Platform.OS !== 'web') return;

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from(e.target.files || []);
      files.forEach((file) => {
        const isVideo = file.type.startsWith('video/');
        appendAsset({
          file,
          type: isVideo ? 'video' : 'image',
          mimeType: file.type,
          fileName: file.name,
        });
      });
    };
    input.click();
  };

  const pickMedia = async () => {
    if (Platform.OS === 'web') {
      handleWebFilePick('image/*,video/*');
      return;
    }
    const hasPermission = await ensureMediaLibraryPermission();
    if (!hasPermission) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: false,
      quality: 0.7,
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      exif: true, // Enable EXIF extraction
    });
    if (!res.canceled && res.assets?.length) {
      res.assets.forEach(asset => {
        appendAsset(asset);
        // Extract GPS from EXIF if available
        if (asset.exif) {
          extractLocationFromExif(asset.exif);
        }
      });
    }
  };

  const takePhoto = async () => {
    if (Platform.OS === 'web') {
      // On web, use file input with capture attribute for camera
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment'; // Use back camera if available
      input.onchange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
          appendAsset({
            file,
            type: 'image',
            mimeType: file.type,
            fileName: file.name,
          });
        }
      };
      input.click();
      return;
    }
    const hasPermission = await ensureCameraPermission();
    if (!hasPermission) return;
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      exif: true, // Enable EXIF extraction
    });
    if (!res.canceled && res.assets && res.assets[0]) {
      const asset = res.assets[0];
      appendAsset(asset);
      // Extract GPS from EXIF if available
      if (asset.exif) {
        extractLocationFromExif(asset.exif);
      }
    }
  };

  const recordVideo = async () => {
    if (Platform.OS === 'web') {
      // On web, use file input with capture attribute for video
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'video/*';
      input.capture = 'environment';
      input.onchange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
          appendAsset({
            file,
            type: 'video',
            mimeType: file.type,
            fileName: file.name,
          });
        }
      };
      input.click();
      return;
    }
    const hasPermission = await ensureCameraPermission();
    if (!hasPermission) return;
    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7,
      videoMaxDuration: 90,
      allowsEditing: false,
    });
    if (!res.canceled && res.assets && res.assets[0]) appendAsset(res.assets[0]);
  };

  async function startRecording() {
    try {
      if (Platform.OS === 'web') {
        Alert.alert(t('common.notSupported'), t('report.webAudioNotSupported'));
        return;
      }

      const perm = await Audio.requestPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert(t('report.permissionNeeded'), t('report.allowMicrophoneAccess'));
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      Alert.alert('Error', 'Failed to start recording');
    }
  }

  async function pauseRecording() {
    try {
      if (recording) {
        await recording.pauseAsync();
        setIsPaused(true);
      }
    } catch (err) {
      console.error('Failed to pause recording', err);
    }
  }

  async function resumeRecording() {
    try {
      if (recording) {
        await recording.resumeAsync();
        setIsPaused(false);
      }
    } catch (err) {
      console.error('Failed to resume recording', err);
    }
  }

  async function stopRecording() {
    setRecording(undefined);
    setRecording(undefined);
    setIsRecording(false);
    setIsPaused(false);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    setAudioUri(uri);

    // Create sound for preview
    const { sound } = await Audio.Sound.createAsync({ uri });
    setSound(sound);

    // Add to media list automatically
    setMedia((prev) => [
      ...prev,
      {
        uri: uri,
        type: 'audio',
        mimeType: 'audio/m4a', // Default for Expo AV High Quality
        name: `voice_note_${Date.now()}.m4a`,
      },
    ]);
  }

  async function playSound() {
    if (sound) {
      await sound.replayAsync();
    }
  }

  const deleteRecording = () => {
    setAudioUri(null);
    setSound(null);
    setMedia(prev => prev.filter(m => m.type !== 'audio'));
  };

  // Extract GPS location from EXIF data
  const extractLocationFromExif = (exif) => {
    try {
      // Check if GPS data exists
      if (!exif) return;

      let latitude = null;
      let longitude = null;

      // EXIF GPS can be in different formats
      // Format 1: GPSLatitude and GPSLongitude arrays (DMS format)
      if (exif.GPSLatitude && exif.GPSLongitude) {
        const latArray = exif.GPSLatitude;
        const lngArray = exif.GPSLongitude;
        const latRef = exif.GPSLatitudeRef || 'N';
        const lngRef = exif.GPSLongitudeRef || 'E';

        // Convert DMS to decimal degrees
        if (Array.isArray(latArray) && latArray.length === 3) {
          latitude = latArray[0] + latArray[1] / 60 + latArray[2] / 3600;
          if (latRef === 'S') latitude = -latitude;
        }

        if (Array.isArray(lngArray) && lngArray.length === 3) {
          longitude = lngArray[0] + lngArray[1] / 60 + lngArray[2] / 3600;
          if (lngRef === 'W') longitude = -longitude;
        }
      }

      // Format 2: Direct decimal values (some cameras)
      if (!latitude && exif.GPSLatitude && typeof exif.GPSLatitude === 'number') {
        latitude = exif.GPSLatitude;
      }
      if (!longitude && exif.GPSLongitude && typeof exif.GPSLongitude === 'number') {
        longitude = exif.GPSLongitude;
      }

      // If we have valid coordinates, set location
      if (latitude && longitude && !isNaN(latitude) && !isNaN(longitude)) {
        console.log('[EXIF] GPS coordinates extracted:', { latitude, longitude });

        setLocation({
          latitude: latitude,
          longitude: longitude,
          address: `Lat ${latitude.toFixed(6)}, Lng ${longitude.toFixed(6)}`
        });

        Alert.alert(
          t('report.locationExtracted') || '📍 Location Extracted',
          t('report.locationExtractedMessage') || `GPS coordinates extracted from photo:\n${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          [{ text: t('common.ok') }]
        );
      } else {
        console.log('[EXIF] No valid GPS coordinates found in image');
      }
    } catch (error) {
      console.error('[EXIF] Error extracting GPS from EXIF:', error);
    }
  };

  const useLocation = async () => {
    try {
      setLocationLoading(true);
      const loc = await getCurrentLocationAsync();
      if (loc) {
        setLocation(loc);
      } else {
        Alert.alert(t('report.locationDenied'), t('report.enableLocationPermission'));
      }
    } catch (err) {
      console.warn('Location error:', err);
      Alert.alert(t('report.locationError'), t('report.locationErrorMessage'));
    } finally {
      setLocationLoading(false);
    }
  };

  const geocodeAddress = async (address) => {
    if (!address || !address.trim()) {
      setLocation(null);
      return;
    }

    try {
      setLocationLoading(true);
      const searchQuery = address.trim();
      console.log('[GEOCODE] Searching for address:', searchQuery);

      // Use Nominatim for forward geocoding
      // Note: Nominatim requires a User-Agent header and has rate limiting
      const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&addressdetails=1&limit=1`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'CivicConnectApp/1.0',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('[GEOCODE] Response:', data);

      if (data && data.length > 0) {
        const result = data[0];
        const addr = result.address || {};
        const fullAddress = [
          addr.road || addr.house_number,
          addr.suburb || addr.neighbourhood,
          addr.city || addr.town || addr.village,
          addr.state,
          addr.postcode,
        ]
          .filter(Boolean)
          .join(', ') || result.display_name;

        const locationData = {
          latitude: parseFloat(result.lat),
          longitude: parseFloat(result.lon),
          address: fullAddress,
        };

        console.log('[GEOCODE] Location found:', locationData);
        setLocation(locationData);
        Alert.alert(t('report.locationFound'), t('report.locationFoundMessage'));
      } else {
        console.warn('[GEOCODE] No results found for:', searchQuery);
        Alert.alert(t('report.addressNotFound'), t('report.addressNotFoundMessage'));
        setLocation(null);
      }
    } catch (err) {
      console.error('[GEOCODE] Error:', err);
      console.error('[GEOCODE] Error details:', err.message, err.stack);
      Alert.alert(
        t('report.geocodingError'),
        `${t('report.geocodingErrorMessage')}\n\n${err.message || ''}`
      );
      setLocation(null);
      setLocation(null);
    } finally {
      setLocationLoading(false);
    }
  };

  // Removed handleAddressChange and handleAddressSubmit as UI is removed
  // Keeping geocodeAddress in case we need it for coordinates or reverse geocoding later logic, 
  // but removing the manual address specific handlers to clean up.


  // Allow manual coordinate entry as fallback
  const handleManualCoordinates = () => {
    setShowCoordinatesInput(true);
  };

  const handleCoordinatesSubmit = () => {
    if (!coordinatesInput.trim()) {
      Alert.alert(t('report.validation'), t('report.enterCoordinatesFirst'));
      return;
    }

    const parts = coordinatesInput.trim().split(',');
    if (parts.length === 2) {
      const lat = parseFloat(parts[0].trim());
      const lon = parseFloat(parts[1].trim());
      setLocation({
        latitude: lat,
        longitude: lon,
        address: `Lat ${lat.toFixed(4)}, Lng ${lon.toFixed(4)}`,
      });
      setShowCoordinatesInput(false);
      setCoordinatesInput('');
      Alert.alert(t('report.locationFound'), t('report.coordinatesSet'));
    } else {
      Alert.alert(t('report.invalidCoordinates'), t('report.invalidCoordinatesMessage'));
    }

  };

  const handleLogout = async () => {
    await clearToken();
    disconnectRealtime();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const resetForm = useCallback(() => {
    // Clear all form fields
    setDescription('');
    setCategory(categories[0]); // Reset to first category
    setPriority('Medium'); // Reset to default priority

    // Clean up object URLs for web before clearing media
    setMedia((currentMedia) => {
      if (Platform.OS === 'web') {
        currentMedia.forEach((item) => {
          if (item.uri && item.uri.startsWith('blob:')) {
            try {
              URL.revokeObjectURL(item.uri);
            } catch (e) {
              // Ignore errors when revoking URLs
            }
          }
        });
      }
      return [];
    });


    setLocation(null); // Clear location
    setCoordinatesInput(''); // Clear coordinates input
    setShowCoordinatesInput(false); // Hide coordinates input
  }, []);

  // Reset form when screen comes into focus (optional - only if form is empty)
  // This ensures a fresh form when navigating back
  useFocusEffect(
    useCallback(() => {
      // Only reset if form appears to be empty (user might be in the middle of filling it)
      // We'll only reset on explicit submission, not on focus
      return () => {
        // Cleanup on blur if needed
      };
    }, [])
  );

  const submit = async () => {
    if (!description) return Alert.alert(t('report.validation'), t('report.addDescription'));

    // Prevent duplicate submissions
    if (submitting) {
      console.log('[SUBMIT] Already submitting, ignoring duplicate call');
      return;
    }

    setSubmitting(true); // Show loading

    try {
      console.log('[SUBMIT] Starting issue submission...');
      const formData = new FormData();
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);

      if (location) {
        formData.append('latitude', String(location.latitude));
        formData.append('longitude', String(location.longitude));
        if (location.address) formData.append('address', location.address);
        console.log('[SUBMIT] Location added:', location.latitude, location.longitude);
      } else {
        console.log('[SUBMIT] No location provided');
      }

      console.log('[SUBMIT] Media count:', media.length);
      for (let i = 0; i < media.length; i++) {
        const item = media[i];
        const filename = item.name || `media_${i}.${item.type === 'video' ? 'mp4' : 'jpg'}`;
        const type = item.mimeType || (item.type === 'video' ? 'video/mp4' : 'image/jpeg');

        if (Platform.OS === 'web' && item.file) {
          // On web, use File object directly
          formData.append('media', item.file, filename);
          console.log('[SUBMIT] Added web media:', filename, type);
        } else if (item.type === 'audio') {
          // Handle Audio for Native
          const fileUri = Platform.OS === 'android' ? item.uri : item.uri.replace('file://', '');
          formData.append('media', {
            uri: fileUri,
            name: item.name,
            type: item.mimeType || 'audio/m4a'
          });
          console.log('[SUBMIT] Added audio:', item.name, item.mimeType);
        } else {
          // On native, use file URI (Images/Videos)
          const fileUri = Platform.OS === 'android' ? item.uri : item.uri.replace('file://', '');
          formData.append('media', {
            uri: fileUri,
            name: filename,
            type: type
          });
          console.log('[SUBMIT] Added native media:', filename, type, fileUri);
        }
      }

      // Send EXIF data as JSON - CRITICAL FIX
      const mediaExifData = media.map(item => item.exif || null);
      if (mediaExifData.some(exif => exif !== null)) {
        formData.append('mediaExif', JSON.stringify(mediaExifData));
        console.log('[SUBMIT] *** Sending EXIF data:', mediaExifData);
      } else {
        console.log('[SUBMIT] *** No EXIF data to send');
      }

      // Add device verification payload for security
      try {
        const deviceVerification = await getDeviceVerificationPayload();
        if (deviceVerification) {
          formData.append('deviceVerification', JSON.stringify(deviceVerification));
          console.log('[SUBMIT] Device verification added');
        }
      } catch (error) {
        console.warn('[SUBMIT] Could not add device verification:', error);
      }

      console.log('[SUBMIT] Sending request to /issues/create');
      const response = await api.post('/issues/create', formData);
      console.log('[SUBMIT] Success! Response:', response.data);

      // Reset form after successful submission
      resetForm();
      setSubmitting(false); // Hide loading

      // Prevent duplicate alert
      if (alertShownRef.current) {
        console.log('[SUBMIT] Alert already shown, skipping duplicate');
        return;
      }
      alertShownRef.current = true;

      Alert.alert(
        t('report.success'),
        t('report.issueSubmitted'),
        [
          {
            text: t('common.ok'),
            onPress: () => {
              alertShownRef.current = false; // Reset for next submission
              navigation.navigate('MyIssues');
            }
          }
        ]
      );
    } catch (err) {
      setSubmitting(false); // Hide loading
      console.error('[SUBMIT] Error submitting issue:', err);
      console.error('[SUBMIT] Error response:', err?.response?.data);
      console.error('[SUBMIT] Error message:', err?.message);
      console.error('[SUBMIT] Error stack:', err?.stack);

      let errorMessage = t('report.tryAgain');
      let errorTitle = t('report.uploadFailed');

      // Check for VPN detection
      if (err?.response?.data?.error_code === 'VPN_DETECTED') {
        errorTitle = '🚫 VPN Detected';
        const details = err.response.data.details || {};
        errorMessage =
          '⚠️ Cannot submit while using VPN/Proxy/Tor.\n\n' +
          '🔒 Security Policy:\n' +
          '• VPN must be disabled\n' +
          '• Proxy/Tor not allowed\n\n' +
          '✅ To submit:\n' +
          '1. Disable VPN\n' +
          '2. Use regular network\n' +
          '3. Try again\n\n';

        if (details.provider) {
          errorMessage += `Detected: ${details.provider}`;
        }

        Alert.alert(errorTitle, errorMessage);
        return;
      }

      // Other error messages
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'Upload timeout! The server is taking too long. This might be because:\n\n• Image is too large\n• Network is slow\n• Backend is processing slowly\n\nTry:\n1. Use a smaller image\n2. Check your Wi-Fi\n3. Try again';
      } else if (err.message === 'Network Error') {
        errorMessage = 'Network error! Cannot reach the server.\n\nMake sure:\n1. PC and phone are on same Wi-Fi\n2. Backend is running on PC\n3. Windows Firewall allows port 4000';
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      }

      Alert.alert(errorTitle, errorMessage);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <LanguageSwitcher />
      <MenuBar navigation={navigation} active="Report" onLogout={handleLogout} userRole={userRole} />
      <Text style={styles.h1}>{t('report.title')}</Text>
      <TextInput
        placeholder={t('report.description')}
        value={description}
        onChangeText={setDescription}
        style={styles.textarea}
        multiline
        placeholderTextColor="#999"
      />
      <Text style={styles.label}>{t('report.category')}</Text>
      <View style={{ marginVertical: 8 }}>
        {categories.map(c => {
          const label = t(`categories.${c.toLowerCase()}`, c);
          return (
            <Button key={c} title={category === c ? `✓ ${label}` : label} onPress={() => setCategory(c)} />
          );
        })}
      </View>
      <Text style={styles.label}>{t('report.priority')}</Text>
      <View style={{ marginVertical: 8 }}>
        {priorities.map(value => {
          const label = t(`report.${value.toLowerCase()}`, value);
          return (
            <Button key={value} title={priority === value ? `✓ ${label}` : label} onPress={() => setPriority(value)} />
          );
        })}
      </View>

      <View style={{ height: 12 }} />
      <Button title={t('report.pickFromGallery')} onPress={pickMedia} />
      <View style={{ height: 8 }} />
      <Button title={t('report.takePhoto')} onPress={takePhoto} />
      <View style={{ height: 8 }} />
      <Button title={t('report.recordVideo')} onPress={recordVideo} />
      <View style={{ height: 8 }} />

      {
        !isRecording && !audioUri && (
          <Button title="🎤 Record Voice Note" onPress={startRecording} color="#d63384" />
        )
      }

      {
        isRecording && (
          <View style={styles.audioPreview}>
            <Text style={{ fontWeight: 'bold', marginBottom: 8, fontSize: 16, color: isPaused ? '#ff9800' : '#d63384' }}>
              {isPaused ? '⏸ Paused' : '🎤 Recording...'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {!isPaused && (
                <Button title="⏸ Pause" onPress={pauseRecording} color="#ff9800" />
              )}
              {isPaused && (
                <Button title="▶ Resume" onPress={resumeRecording} color="#28a745" />
              )}
              <Button title="🛑 Stop" onPress={stopRecording} color="#dc3545" />
            </View>
          </View>
        )
      }

      {
        audioUri && (
          <View style={styles.audioPreview}>
            <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Voice Note Recorded</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="▶ Play" onPress={playSound} />
              <Button title="🗑 Delete" onPress={deleteRecording} color="#dc3545" />
            </View>
          </View>
        )
      }

      <View style={{ height: 12 }} />
      <ScrollView horizontal>
        {media.map((m, idx) => (
          m.type === 'video'
            ? (
              <View key={`${m.uri}_${idx}`} style={styles.videoPreview}>
                <Text style={{ fontWeight: '600', color: '#000' }}>{`${t('report.recordVideo')} ${idx + 1}`}</Text>
                <Text style={{ fontSize: 12, color: '#555' }}>{t('report.videoHint')}</Text>
              </View>
            )
            : (
              <Image key={`${m.uri}_${idx}`} source={{ uri: m.uri }} style={{ width: 120, height: 120, margin: 6, borderRadius: 8 }} />
            )
        ))}
      </ScrollView>

      <View style={{ height: 12 }} />
      <Text style={styles.label}>{t('report.location')}</Text>

      <View style={styles.locationOptions}>
        <Button
          title={locationLoading ? t('report.loading') : t('report.useCurrentLocation')}
          onPress={useLocation}
          disabled={locationLoading}
        />


        <View style={{ height: 12 }} />

        {!showCoordinatesInput && (
          <View style={{ marginTop: 8 }}>
            <Button
              title={t('report.orEnterCoordinates')}
              onPress={handleManualCoordinates}
              disabled={locationLoading}
              color="#666"
            />
          </View>
        )}

        {showCoordinatesInput && (
          <View style={styles.coordinatesInputContainer}>
            <Text style={styles.manualAddressLabel}>{t('report.enterCoordinates')}</Text>
            <Text style={styles.coordinatesHint}>{t('report.coordinatesHint')}</Text>
            <TextInput
              placeholder="28.6139, 77.2090"
              value={coordinatesInput}
              onChangeText={setCoordinatesInput}
              style={styles.addressInput}
              placeholderTextColor="#999"
              keyboardType="numbers-and-punctuation"
              editable={!locationLoading}
            />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <Button
                  title={t('common.ok')}
                  onPress={handleCoordinatesSubmit}
                  disabled={locationLoading}
                  color="#007AFF"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  title={t('common.cancel')}
                  onPress={() => {
                    setShowCoordinatesInput(false);
                    setCoordinatesInput('');
                  }}
                  disabled={locationLoading}
                  color="#666"
                />
              </View>
            </View>
          </View>
        )}
      </View>

      {
        location && (
          <View style={styles.locationBox}>
            <Text style={styles.locationLabel}>{t('report.locationSet')}</Text>
            <Text style={styles.locationText}>
              {location.address || `Lat ${location.latitude.toFixed(4)}, Lng ${location.longitude.toFixed(4)}`}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setLocation(null);
              }}
              style={styles.clearLocationButton}
            >
              <Text style={styles.clearLocationText}>{t('report.clearLocation')}</Text>
            </TouchableOpacity>
          </View>
        )
      }
      <View style={{ height: 12 }} />
      <Button
        title={submitting ? 'Uploading... Please wait' : t('report.submitIssue')}
        onPress={submit}
        disabled={submitting}
      />
    </ScrollView >
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff' },
  h1: { fontSize: 22, marginBottom: 12, color: '#000', fontWeight: 'bold' },
  label: { fontSize: 16, color: '#000', fontWeight: '600', marginTop: 8, marginBottom: 4 },
  textarea: { borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6, minHeight: 100, textAlignVertical: 'top', color: '#000' },
  videoPreview: { width: 140, height: 120, margin: 6, borderRadius: 8, backgroundColor: '#e1f0ff', alignItems: 'center', justifyContent: 'center' },
  audioPreview: { padding: 15, backgroundColor: '#f0f0f0', borderRadius: 8, marginVertical: 10, alignItems: 'center' },
  locationOptions: {
    marginTop: 8,
    marginBottom: 12,
  },
  orText: {
    textAlign: 'center',
    color: '#666',
    marginVertical: 12,
    fontSize: 14,
  },
  manualAddressLabel: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 6,
  },
  addressInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 6,
    color: '#000',
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  locationBox: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f1f5f9',
    borderRadius: 8
  },
  locationLabel: {
    fontSize: 12,
    color: '#555',
    textTransform: 'uppercase',
    marginBottom: 4,
    fontWeight: '600'
  },
  locationText: {
    fontSize: 14,
    color: '#222',
    marginBottom: 8
  },
  clearLocationButton: {
    marginTop: 8,
    padding: 6,
    alignItems: 'center',
  },
  clearLocationText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
  },
  coordinatesInputContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  coordinatesHint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
});
