import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Button,
  Alert,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import {
  startRouteTracking,
  addRoutePoint,
  updateRouteStatus,
  watchPosition,
  getRoutes,
  deleteRoute,
} from '../utils/routeTracking';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function RouteTrackingScreen({ navigation }) {
  const [route, setRoute] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pointCount, setPointCount] = useState(0);
  const [currentLocation, setCurrentLocation] = useState(null);
  const watchSubscriptionRef = useRef(null);
  const { t } = useLanguage();

  useEffect(() => {
    loadRoutes();
    return () => {
      // Cleanup: stop watching position when component unmounts
      if (watchSubscriptionRef.current) {
        watchSubscriptionRef.current();
        watchSubscriptionRef.current = null;
      }
    };
  }, []);

  const loadRoutes = async () => {
    try {
      setLoading(true);
      const data = await getRoutes();
      setRoutes(data);
    } catch (error) {
      console.error('Error loading routes:', error);
      Alert.alert(t('route.error'), error.message || t('route.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const startTracking = async () => {
    try {
      setLoading(true);
      const newRoute = await startRouteTracking(
        `Route ${new Date().toLocaleString()}`,
        '',
        null
      );
      setRoute(newRoute);
      setIsTracking(true);
      setPointCount(1);

      // Start watching position
      watchSubscriptionRef.current = watchPosition(
        async (location) => {
          setCurrentLocation(location);
          try {
            await addRoutePoint(newRoute._id, location);
            setPointCount((prev) => prev + 1);
          } catch (error) {
            console.error('Error adding route point:', error);
          }
        },
        (error) => {
          console.error('Location watch error:', error);
          Alert.alert(t('route.error'), error.message || t('route.locationError'));
        }
      );

      Alert.alert(t('route.success'), t('route.trackingStarted'));
    } catch (error) {
      console.error('Error starting tracking:', error);
      Alert.alert(t('route.error'), error.message || t('route.startFailed'));
    } finally {
      setLoading(false);
    }
  };

  const stopTracking = async () => {
    if (!route) return;

    try {
      setLoading(true);
      
      // Stop watching position
      if (watchSubscriptionRef.current) {
        watchSubscriptionRef.current();
        watchSubscriptionRef.current = null;
      }

      await updateRouteStatus(route._id, 'completed');
      Alert.alert(t('route.success'), t('route.trackingStopped'));
      
      setRoute(null);
      setIsTracking(false);
      setCurrentLocation(null);
      loadRoutes();
    } catch (error) {
      console.error('Error stopping tracking:', error);
      Alert.alert(t('route.error'), error.message || t('route.stopFailed'));
    } finally {
      setLoading(false);
    }
  };

  const pauseTracking = async () => {
    if (!route) return;

    try {
      setLoading(true);
      
      // Stop watching position
      if (watchSubscriptionRef.current) {
        watchSubscriptionRef.current();
        watchSubscriptionRef.current = null;
      }

      await updateRouteStatus(route._id, 'paused');
      setIsTracking(false);
      Alert.alert(t('route.success'), t('route.trackingPaused'));
    } catch (error) {
      console.error('Error pausing tracking:', error);
      Alert.alert(t('route.error'), error.message || t('route.pauseFailed'));
    } finally {
      setLoading(false);
    }
  };

  const resumeTracking = async () => {
    if (!route) return;

    try {
      setLoading(true);
      await updateRouteStatus(route._id, 'active');
      setIsTracking(true);

      // Resume watching position
      watchSubscriptionRef.current = watchPosition(
        async (location) => {
          setCurrentLocation(location);
          try {
            await addRoutePoint(route._id, location);
            setPointCount((prev) => prev + 1);
          } catch (error) {
            console.error('Error adding route point:', error);
          }
        },
        (error) => {
          console.error('Location watch error:', error);
          Alert.alert(t('route.error'), error.message || t('route.locationError'));
        }
      );

      Alert.alert(t('route.success'), t('route.trackingResumed'));
    } catch (error) {
      console.error('Error resuming tracking:', error);
      Alert.alert(t('route.error'), error.message || t('route.resumeFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRoute = async (routeId) => {
    Alert.alert(
      t('route.deleteTitle'),
      t('route.deleteMessage'),
      [
        { text: t('actions.cancel'), style: 'cancel' },
        {
          text: t('actions.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await deleteRoute(routeId);
              Alert.alert(t('route.success'), t('route.deleted'));
              loadRoutes();
            } catch (error) {
              console.error('Error deleting route:', error);
              Alert.alert(t('route.error'), error.message || t('route.deleteFailed'));
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const formatDistance = (meters) => {
    if (meters < 1000) {
      return `${meters.toFixed(0)} m`;
    }
    return `${(meters / 1000).toFixed(2)} km`;
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <ScrollView style={styles.container}>
      <LanguageSwitcher />
      <Text style={styles.h1}>{t('route.title')}</Text>

      {loading && <ActivityIndicator size="large" color="#007AFF" />}

      {/* Current Tracking Status */}
      {route && (
        <View style={styles.trackingCard}>
          <Text style={styles.cardTitle}>{t('route.currentRoute')}</Text>
          <Text style={styles.routeName}>{route.name}</Text>
          <Text style={styles.stats}>
            {t('route.points')}: {pointCount || route.points?.length || 0}
          </Text>
          {route.totalDistance > 0 && (
            <Text style={styles.stats}>
              {t('route.distance')}: {formatDistance(route.totalDistance)}
            </Text>
          )}
          {route.duration > 0 && (
            <Text style={styles.stats}>
              {t('route.duration')}: {formatDuration(route.duration)}
            </Text>
          )}
          {currentLocation && (
            <Text style={styles.location}>
              {t('route.currentLocation')}: {currentLocation.address || `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}`}
            </Text>
          )}

          <View style={styles.buttonRow}>
            {isTracking ? (
              <>
                <Button
                  title={t('route.pause')}
                  onPress={pauseTracking}
                  color="#FF9500"
                  disabled={loading}
                />
                <View style={{ width: 10 }} />
                <Button
                  title={t('route.stop')}
                  onPress={stopTracking}
                  color="#FF3B30"
                  disabled={loading}
                />
              </>
            ) : (
              <Button
                title={t('route.resume')}
                onPress={resumeTracking}
                color="#34C759"
                disabled={loading}
              />
            )}
          </View>
        </View>
      )}

      {/* Start Tracking Button */}
      {!route && (
        <View style={styles.buttonContainer}>
          <Button
            title={t('route.startTracking')}
            onPress={startTracking}
            color="#007AFF"
            disabled={loading}
          />
        </View>
      )}

      {/* Routes List */}
      <Text style={styles.sectionTitle}>{t('route.previousRoutes')}</Text>
      {routes.length === 0 ? (
        <Text style={styles.emptyText}>{t('route.noRoutes')}</Text>
      ) : (
        routes.map((r) => (
          <View key={r._id} style={styles.routeCard}>
            <Text style={styles.routeName}>{r.name}</Text>
            <Text style={styles.routeInfo}>
              {t('route.status')}: {r.status}
            </Text>
            <Text style={styles.routeInfo}>
              {t('route.points')}: {r.points?.length || 0}
            </Text>
            {r.totalDistance > 0 && (
              <Text style={styles.routeInfo}>
                {t('route.distance')}: {formatDistance(r.totalDistance)}
              </Text>
            )}
            {r.duration > 0 && (
              <Text style={styles.routeInfo}>
                {t('route.duration')}: {formatDuration(r.duration)}
              </Text>
            )}
            <Text style={styles.routeInfo}>
              {t('route.started')}: {new Date(r.startedAt).toLocaleString()}
            </Text>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteRoute(r._id)}
            >
              <Text style={styles.deleteButtonText}>{t('actions.delete')}</Text>
            </TouchableOpacity>
          </View>
        ))
      )}

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  h1: {
    fontSize: 24,
    marginBottom: 16,
    textAlign: 'center',
    color: '#000',
    fontWeight: 'bold',
  },
  trackingCard: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
  },
  routeCard: {
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000',
  },
  routeInfo: {
    fontSize: 14,
    marginBottom: 4,
    color: '#666',
  },
  stats: {
    fontSize: 14,
    marginBottom: 4,
    color: '#000',
  },
  location: {
    fontSize: 12,
    marginTop: 8,
    color: '#666',
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    color: '#000',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    padding: 8,
    borderRadius: 6,
    marginTop: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

