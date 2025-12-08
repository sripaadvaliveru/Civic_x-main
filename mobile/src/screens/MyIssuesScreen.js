import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { Audio } from 'expo-av';
import api from '../api/api';
import MenuBar from '../components/MenuBar';
import { clearToken, getUser } from '../utils/auth';
import { disconnectRealtime, subscribeToIssueEvents } from '../utils/realtime';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

const formatStatus = (status, t) => {
  if (!status) return '';
  const normalized = status.toLowerCase().replace(/\s+/g, '');
  switch (normalized) {
    case 'pending':
      return t('status.pending');
    case 'acknowledged':
      return t('status.acknowledged');
    case 'inprogress':
      return t('status.inProgress');
    case 'resolved':
      return t('status.resolved');
    default:
      return status;
  }
};

export default function MyIssuesScreen({ navigation }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sound, setSound] = useState(null);
  const [playingAudioId, setPlayingAudioId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const { t } = useLanguage();

  useFocusEffect(
    useCallback(() => {
      const loadUser = async () => {
        const user = await getUser();
        setUserRole(user?.role || null);
      };
      loadUser();
    }, [])
  );

  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await api.get('/issues/my');
      console.log('[MY ISSUES] Fetched issues:', resp.data?.length || 0, 'issues');
      if (resp.data && resp.data.length > 0) {
        console.log('[MY ISSUES] First issue status:', resp.data[0].status);
      }
      setIssues(resp.data);
    } catch (err) {
      console.warn('[MY ISSUES] Error fetching issues:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchIssues();
    }, [fetchIssues])
  );

  useEffect(() => {
    const unsubscribe = subscribeToIssueEvents((event) => {
      if (!event) return;
      fetchIssues();
    });
    return unsubscribe;
  }, [fetchIssues]);

  // Cleanup sound
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const playAudio = async (uri, audioId) => {
    try {
      // If same audio is playing, pause it
      if (playingAudioId === audioId && sound && isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
        return;
      }

      // If same audio is paused, resume it
      if (playingAudioId === audioId && sound && !isPlaying) {
        await sound.playAsync();
        setIsPlaying(true);
        return;
      }

      // Otherwise, stop current and play new
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });

      const fullUri = uri.startsWith('http') ? uri : `${api.defaults.baseURL}/${uri}`;
      const { sound: newSound } = await Audio.Sound.createAsync({ uri: fullUri });
      setSound(newSound);
      setPlayingAudioId(audioId);
      setIsPlaying(true);
      await newSound.playAsync();

      // Reset when finished
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
          setPlayingAudioId(null);
        }
      });
    } catch (error) {
      console.error('Failed to play audio', error);
      Alert.alert('Error', 'Could not play audio');
    }
  };

  const stopAudio = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
        setIsPlaying(false);
        setPlayingAudioId(null);
      }
    } catch (error) {
      console.error('Failed to stop audio', error);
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

  const handleDelete = (itemId, itemDescription) => {
    Alert.alert(
      t('issues.deleteConfirm'),
      t('issues.deleteConfirmMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('issues.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              console.log(`[DELETE] Attempting to delete issue: ${itemId}`);
              const response = await api.delete(`/issues/${itemId}`);
              console.log(`[DELETE] Delete response:`, response.data);
              Alert.alert(t('issues.deleted'), t('issues.deletedMessage'), [
                { text: t('common.ok'), onPress: () => fetchIssues() }
              ]);
            } catch (err) {
              console.error('[DELETE] Error:', err);
              console.error('[DELETE] Error response:', err?.response?.data);
              const errorMessage = err?.response?.data?.message || err?.message || t('issues.tryAgain');
              Alert.alert(t('issues.deleteFailed'), errorMessage);
            }
          }
        }
      ]
    );
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: '#fff' }}>
      <LanguageSwitcher />
      <MenuBar navigation={navigation} active="MyIssues" onLogout={handleLogout} userRole={userRole} />
      <Text style={{ fontSize: 20, marginBottom: 8, color: '#000', fontWeight: 'bold' }}>{t('issues.myIssues')}</Text>
      <FlatList
        data={issues}
        keyExtractor={item => item._id || item.id}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchIssues} />
        }
        renderItem={({ item }) => {
          const getStatusColor = (status) => {
            if (!status) return '#6c757d';
            const normalized = status.toLowerCase().replace(/\s+/g, '');
            switch (normalized) {
              case 'pending': return '#ffc107';
              case 'acknowledged': return '#17a2b8';
              case 'inprogress': return '#007bff';
              case 'resolved': return '#28a745';
              default: return '#6c757d';
            }
          };

          return (
            <View style={styles.card}>
              <TouchableOpacity
                onPress={() => navigation.navigate('IssueDetail', { id: item._id || item.id })}
                style={{ flex: 1 }}
              >
                <Text style={{ fontWeight: 'bold', color: '#000', fontSize: 16 }}>{item.category} — {item.priority}</Text>
                <Text numberOfLines={1} style={{ color: '#333', marginVertical: 4, fontSize: 14 }}>{item.description}</Text>

                {/* Media Indicators */}
                <View style={{ flexDirection: 'row', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                  {item.media?.some(m => m.type === 'audio') && (
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      <TouchableOpacity
                        onPress={() => {
                          const audio = item.media.find(m => m.type === 'audio');
                          if (audio && audio.url) playAudio(audio.url, item._id);
                        }}
                        style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: playingAudioId === item._id && isPlaying ? '#28a745' : '#f0f0f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 }}
                      >
                        <Text style={{ fontSize: 12, color: playingAudioId === item._id && isPlaying ? '#fff' : '#d63384', fontWeight: '600' }}>
                          {playingAudioId === item._id ? (isPlaying ? '⏸ Pause' : '▶ Resume') : '▶ Play'} Voice
                        </Text>
                      </TouchableOpacity>
                      {playingAudioId === item._id && (
                        <TouchableOpacity
                          onPress={stopAudio}
                          style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#dc3545', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 }}
                        >
                          <Text style={{ fontSize: 12, color: '#fff', fontWeight: '600' }}>⏹ Stop</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                  {item.media?.some(m => m.type === 'video') && (
                    <Text style={{ fontSize: 12, color: '#007bff' }}>🎥 Video</Text>
                  )}
                  {item.media?.some(m => m.type === 'image') && (
                    <Text style={{ fontSize: 12, color: '#6610f2' }}>📷 Image</Text>
                  )}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                  <Text style={{ color: '#000', fontSize: 14, fontWeight: '600', marginRight: 8 }}>{t('issues.status')}:</Text>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 4, backgroundColor: getStatusColor(item.status), borderRadius: 12 }}>
                    <Text style={{ color: 'white', fontSize: 12, fontWeight: '600' }}>{formatStatus(item.status, t)}</Text>
                  </View>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(item._id || item.id, item.description)}
                style={styles.deleteButton}
              >
                <Text style={styles.deleteButtonText}>{t('issues.delete')}</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
