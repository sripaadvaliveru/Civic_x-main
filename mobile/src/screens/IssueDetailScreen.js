import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Linking, Alert, StyleSheet, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Audio } from 'expo-av';
import api from '../api/api';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function IssueDetailScreen({ route }) {
  const { id } = route.params;
  const navigation = useNavigation();
  const [issue, setIssue] = useState(null);
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const { t } = useLanguage();

  useEffect(() => { fetch(); }, []);

  const fetch = async () => {
    try {
      const resp = await api.get(`/issues/${id}`);
      console.log('[ISSUE DETAIL] Fetched issue:', {
        id: resp.data._id,
        status: resp.data.status,
        category: resp.data.category
      });
      setIssue(resp.data);
      // Set existing rating if available
      if (resp.data.rating && resp.data.rating.score) {
        setRating(resp.data.rating.score);
        setRatingComment(resp.data.rating.comment || '');
      }
    } catch (err) {
      console.warn('[ISSUE DETAIL] Error fetching issue:', err);
    }
  };

  // Cleanup sound
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const playAudio = async (uri) => {
    try {
      // If audio is playing, pause it
      if (sound && isPlaying) {
        await sound.pauseAsync();
        setIsPlaying(false);
        return;
      }

      // If audio is paused, resume it
      if (sound && !isPlaying) {
        await sound.playAsync();
        setIsPlaying(true);
        return;
      }

      // Otherwise start new playback
      if (sound) {
        await sound.unloadAsync();
        setSound(null);
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
      });

      const fullUri = uri.startsWith('http') ? uri : `${api.defaults.baseURL}/${uri}`;
      console.log('Playing audio from:', fullUri);

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: fullUri },
        { shouldPlay: true }
      );
      setSound(newSound);
      setIsPlaying(true);

      // Reset when finished
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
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
      }
    } catch (error) {
      console.error('Failed to stop audio', error);
    }
  };

  const handleSubmitRating = async () => {
    if (rating === 0) {
      Alert.alert(t('rating.error'), t('rating.selectRating'));
      return;
    }

    try {
      setSubmittingRating(true);
      const response = await api.post(`/issues/${id}/rate`, {
        score: rating,
        comment: ratingComment.trim(),
      });

      Alert.alert(t('rating.success'), t('rating.submitted'));
      fetch(); // Refresh issue data
    } catch (err) {
      console.error('Error submitting rating:', err);
      const errorMessage = err?.response?.data?.message || err?.message || t('rating.submitFailed');
      Alert.alert(t('rating.error'), errorMessage);
    } finally {
      setSubmittingRating(false);
    }
  };

  if (!issue) return <View style={{ padding: 16, backgroundColor: '#fff', flex: 1 }}><Text style={{ color: '#000' }}>{t('issues.loading')}</Text></View>;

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

  const translateStatus = (status) => {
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

  const handleDelete = () => {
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
              console.log(`[DELETE] Attempting to delete issue: ${id}`);
              const response = await api.delete(`/issues/${id}`);
              console.log(`[DELETE] Delete response:`, response.data);
              Alert.alert(t('issues.deleted'), t('issues.deletedMessage'), [
                { text: t('common.ok'), onPress: () => navigation.goBack() }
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
    <ScrollView style={{ padding: 16, backgroundColor: '#fff' }}>
      <LanguageSwitcher />
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backButtonText}>← {t('common.back')}</Text>
      </TouchableOpacity>
      <View style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#000' }}>{issue.category}</Text>
        <View style={{ flexDirection: 'row', marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Text style={{ fontSize: 16, color: '#000', fontWeight: '600', marginRight: 8 }}>{t('report.priority')}: {issue.priority}</Text>
          <View style={{ marginTop: 4, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: getStatusColor(issue.status), borderRadius: 12 }}>
            <Text style={{ color: 'white', fontSize: 13, fontWeight: '600' }}>{translateStatus(issue.status)}</Text>
          </View>
        </View>
      </View>

      {/* Status Section - More Prominent */}
      <View style={{ marginBottom: 16, padding: 12, backgroundColor: '#f8f9fa', borderRadius: 8, borderLeftWidth: 4, borderLeftColor: getStatusColor(issue.status) }}>
        <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 6, color: '#000' }}>{t('issues.status')}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ paddingHorizontal: 12, paddingVertical: 8, backgroundColor: getStatusColor(issue.status), borderRadius: 8 }}>
            <Text style={{ color: 'white', fontSize: 15, fontWeight: '700' }}>{translateStatus(issue.status || 'Pending')}</Text>
          </View>
        </View>
      </View>

      <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8, color: '#000' }}>{t('report.description')}</Text>
      <Text style={{ marginBottom: 16, lineHeight: 22, color: '#333' }}>{issue.description || t('common.notAvailable')}</Text>

      {issue.media && issue.media.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8, color: '#000' }}>{t('issues.attachments')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {issue.media.map((m, idx) => {
              console.log(`[EXIF DEBUG] Media item ${idx}:`, { type: m.type, hasExif: !!m.exif, exif: m.exif });
              const mediaUri = m.url || m.path || m;
              const isVideo = m.type === 'video' || m.mimeType?.includes('video');
              const isAudio = m.type === 'audio' || m.mimeType?.includes('audio') || mediaUri.endsWith('.m4a') || mediaUri.endsWith('.mp3');

              if (isAudio) {
                return (
                  <View key={`audio-${idx}`} style={{ marginRight: 12 }}>
                    <View style={{ width: 220, padding: 18, borderRadius: 12, backgroundColor: '#fff', borderWidth: 2, borderColor: '#d63384', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 }}>
                      {/* Header with Mic Icon */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#fce4ec', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}>
                          <Text style={{ fontSize: 20 }}>🎤</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontWeight: '700', color: '#d63384', fontSize: 15 }}>Audio Recording</Text>
                          <Text style={{ fontSize: 11, color: '#999', marginTop: 2 }}>Voice Note Attached</Text>
                        </View>
                      </View>

                      {/* Playback Controls */}
                      <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                        <TouchableOpacity
                          onPress={() => playAudio(mediaUri)}
                          style={{
                            flex: 1,
                            paddingVertical: 12,
                            paddingHorizontal: 16,
                            backgroundColor: isPlaying ? '#28a745' : '#d63384',
                            borderRadius: 8,
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.2,
                            shadowRadius: 2,
                            elevation: 2
                          }}
                        >
                          <Text style={{ fontSize: 18, marginRight: 6 }}>
                            {isPlaying ? '⏸️' : '▶️'}
                          </Text>
                          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>
                            {isPlaying ? 'Pause' : 'Play'}
                          </Text>
                        </TouchableOpacity>

                        {sound && (
                          <TouchableOpacity
                            onPress={stopAudio}
                            style={{
                              paddingVertical: 12,
                              paddingHorizontal: 14,
                              backgroundColor: '#dc3545',
                              borderRadius: 8,
                              alignItems: 'center',
                              justifyContent: 'center',
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 1 },
                              shadowOpacity: 0.2,
                              shadowRadius: 2,
                              elevation: 2
                            }}
                          >
                            <Text style={{ fontSize: 16 }}>⏹️</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  </View>
                );
              }

              return isVideo ? (
                <TouchableOpacity
                  key={`video-${idx}`}
                  onPress={() => Linking.openURL(mediaUri)}
                  style={{ width: 200, height: 120, marginRight: 12, borderRadius: 8, backgroundColor: '#e1f5fe', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Text style={{ fontWeight: '600', color: '#000' }}>{`${t('report.recordVideo')} ${idx + 1}`}</Text>
                  <Text style={{ fontSize: 12, color: '#555' }}>{t('issues.tapToOpen')}</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  key={`img-${idx}`}
                  onPress={async () => {
                    if (m.exif && (m.exif.latitude || m.exif.dateTaken || m.exif.make)) {
                      const exifInfo = [];

                      // GPS Location - Convert to readable address
                      if (m.exif.latitude && m.exif.longitude) {
                        try {
                          const url = `https://nominatim.openstreetmap.org/reverse?lat=${m.exif.latitude}&lon=${m.exif.longitude}&format=json`;
                          const response = await fetch(url, {
                            headers: { 'User-Agent': 'CivicConnectApp/1.0' },
                          });
                          const data = await response.json();

                          if (data && data.display_name) {
                            exifInfo.push(`📍 LOCATION:\n${data.display_name}`);
                          } else {
                            exifInfo.push(`📍 LOCATION:\nLat: ${m.exif.latitude.toFixed(6)}, Lon: ${m.exif.longitude.toFixed(6)}`);
                          }
                        } catch (error) {
                          console.error('Reverse geocoding failed:', error);
                          exifInfo.push(`📍 LOCATION:\nLat: ${m.exif.latitude.toFixed(6)}, Lon: ${m.exif.longitude.toFixed(6)}`);
                        }
                      }

                      // Date and Time
                      if (m.exif.dateTaken) {
                        try {
                          // dateTaken is a string from EXIF
                          const photoDate = new Date(m.exif.dateTaken);
                          if (!isNaN(photoDate.getTime())) {
                            exifInfo.push(`📅 DATE:\n${photoDate.toLocaleDateString()}\n\n🕐 TIME:\n${photoDate.toLocaleTimeString()}`);
                          } else {
                            // If date parsing fails, show raw string
                            exifInfo.push(`📅 DATE/TIME:\n${m.exif.dateTaken}`);
                          }
                        } catch (err) {
                          exifInfo.push(`📅 DATE/TIME:\n${m.exif.dateTaken}`);
                        }
                      }

                      // Camera Info
                      if (m.exif.make || m.exif.model) {
                        exifInfo.push(`📱 CAMERA:\n${m.exif.make || ''} ${m.exif.model || ''}`.trim());
                      }

                      Alert.alert('📷 Photo Information', exifInfo.join('\n\n'));
                    } else {
                      Alert.alert('Photo Information', 'No EXIF metadata available for this photo.');
                    }
                  }}
                >
                  <Image
                    source={{ uri: mediaUri }}
                    style={{ width: 200, height: 200, marginRight: 8, borderRadius: 8 }}
                  />
                  {m.exif && (m.exif.latitude || m.exif.dateTaken) && (
                    <View style={{ position: 'absolute', top: 8, right: 16, backgroundColor: 'rgba(0,0,0,0.7)', padding: 6, borderRadius: 6 }}>
                      <Text style={{ color: '#fff', fontSize: 11, fontWeight: 'bold' }}>ℹ️ EXIF</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {issue.location && (
        <View style={{ marginBottom: 16, padding: 12, backgroundColor: '#f8f9fa', borderRadius: 8 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8, color: '#000' }}>{t('common.location')}</Text>
          <Text style={{ color: '#666' }}>{t('common.address')}: {issue.location.address || t('common.notAvailable')}</Text>
          {issue.location.latitude && issue.location.longitude && (
            <Text style={{ color: '#999', fontSize: 12, marginTop: 4 }}>
              {t('common.coordinates')}: {issue.location.latitude}, {issue.location.longitude}
            </Text>
          )}
        </View>
      )}

      {issue.assignedOfficerName && (
        <View style={{ marginBottom: 16, padding: 12, backgroundColor: '#e7f3ff', borderRadius: 8 }}>
          <Text style={{ fontSize: 18, fontWeight: '600', marginBottom: 8, color: '#000' }}>{t('common.assignedTo')}</Text>
          <Text style={{ color: '#666' }}>{t('common.officer')}: {issue.assignedOfficerName}</Text>
          {issue.assignedDepartment && (
            <Text style={{ color: '#666' }}>{t('common.department')}: {issue.assignedDepartment}</Text>
          )}
        </View>
      )}

      <Text style={{ fontSize: 18, fontWeight: '600', marginTop: 8, marginBottom: 12, color: '#000' }}>{t('issues.timeline')}</Text>
      {issue.timeline && issue.timeline.length > 0 ? (
        issue.timeline.map((entry, idx) => (
          <View key={idx} style={{ marginBottom: 12, padding: 12, backgroundColor: '#f8f9fa', borderRadius: 8, borderLeftWidth: 4, borderLeftColor: getStatusColor(entry.status) }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <Text style={{ fontWeight: '600', color: getStatusColor(entry.status) }}>{translateStatus(entry.status)}</Text>
              <Text style={{ fontSize: 12, color: '#999' }}>
                {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString()}
              </Text>
            </View>
            {entry.note && <Text style={{ color: '#666', fontSize: 14, marginTop: 4 }}>{entry.note}</Text>}
          </View>
        ))
      ) : (
        <Text style={{ color: '#999', fontStyle: 'italic' }}>{t('issues.timelineEmpty')}</Text>
      )}

      {/* Rating Section - Only show if issue is resolved and not yet rated */}
      {issue.status === 'Resolved' && !issue.rating?.score && (
        <View style={styles.ratingSection}>
          <Text style={styles.ratingTitle}>{t('rating.title')}</Text>
          <Text style={styles.ratingSubtitle}>{t('rating.subtitle')}</Text>

          {/* Star Rating */}
          <View style={styles.starContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity
                key={star}
                onPress={() => setRating(star)}
                style={styles.starButton}
              >
                <Text style={[styles.star, rating >= star && styles.starFilled]}>
                  ★
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {rating > 0 && (
            <Text style={styles.ratingText}>
              {rating === 1 ? t('rating.oneStar') :
                rating === 2 ? t('rating.twoStars') :
                  rating === 3 ? t('rating.threeStars') :
                    rating === 4 ? t('rating.fourStars') :
                      t('rating.fiveStars')}
            </Text>
          )}

          {/* Comment Input */}
          <Text style={styles.commentLabel}>{t('rating.comment')} ({t('rating.optional')})</Text>
          <TextInput
            style={styles.commentInput}
            placeholder={t('rating.commentPlaceholder')}
            value={ratingComment}
            onChangeText={setRatingComment}
            multiline
            numberOfLines={4}
            placeholderTextColor="#999"
          />

          {/* Submit Rating Button */}
          <TouchableOpacity
            onPress={handleSubmitRating}
            style={[styles.ratingButton, submittingRating && styles.ratingButtonDisabled]}
            disabled={submittingRating || rating === 0}
          >
            <Text style={styles.ratingButtonText}>
              {submittingRating ? t('rating.submitting') : t('rating.submit')}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Display Existing Rating */}
      {issue.rating && issue.rating.score && (
        <View style={styles.ratingDisplay}>
          <Text style={styles.ratingTitle}>{t('rating.yourRating')}</Text>
          <View style={styles.starContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Text
                key={star}
                style={[styles.star, styles.starFilled, issue.rating.score >= star && {}, issue.rating.score < star && styles.starUnfilled]}
              >
                ★
              </Text>
            ))}
          </View>
          {issue.rating.comment && (
            <Text style={styles.ratingCommentText}>{issue.rating.comment}</Text>
          )}
        </View>
      )}

      <View style={{ marginTop: 20, marginBottom: 20 }}>
        <TouchableOpacity
          onPress={handleDelete}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteButtonText}>{t('issues.delete')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  backButton: {
    marginBottom: 16,
    paddingVertical: 8,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  ratingSection: {
    marginTop: 20,
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  ratingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#000',
  },
  ratingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  starContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  starButton: {
    padding: 4,
  },
  star: {
    fontSize: 32,
    color: '#ddd',
  },
  starFilled: {
    color: '#FFD700',
  },
  starUnfilled: {
    color: '#ddd',
  },
  ratingText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  commentLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000',
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  ratingButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  ratingButtonDisabled: {
    backgroundColor: '#ccc',
  },
  ratingButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  ratingDisplay: {
    marginTop: 20,
    marginBottom: 20,
    padding: 16,
    backgroundColor: '#e7f3ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#b3d9ff',
  },
  ratingCommentText: {
    marginTop: 12,
    fontSize: 14,
    color: '#333',
    fontStyle: 'italic',
  },
});
