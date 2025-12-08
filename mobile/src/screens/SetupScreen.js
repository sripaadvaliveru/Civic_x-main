import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { saveApiUrl, getApiUrl } from '../utils/config';
import { updateBaseUrl } from '../api/api';
import { disconnectRealtime } from '../utils/realtime';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function SetupScreen({ navigation }) {
  const [apiUrl, setApiUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    loadCurrentUrl();
  }, []);

  const loadCurrentUrl = async () => {
    try {
      const url = await getApiUrl();
      if (url) {
        // Remove /api suffix for display
        const displayUrl = url.replace(/\/api$/, '');
        setApiUrl(displayUrl);
      }
    } catch (error) {
      console.warn('Error loading API URL:', error);
    }
  };

  const handleSave = async () => {
    if (!apiUrl.trim()) {
      return Alert.alert(t('setup.validation'), t('setup.urlRequired'));
    }

    // Basic URL validation
    let url = apiUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'http://' + url;
    }

    try {
      setLoading(true);
      await saveApiUrl(url);
      await updateBaseUrl();
      
      // Disconnect realtime to reconnect with new URL
      disconnectRealtime();
      
      Alert.alert(
        t('setup.success'),
        t('setup.urlSaved'),
        [
          {
            text: t('common.ok'),
            onPress: () => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.replace('Login');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.warn('Error saving API URL:', error);
      Alert.alert(t('setup.error'), t('setup.saveFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    Alert.alert(
      t('setup.resetTitle'),
      t('setup.resetMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('setup.reset'),
          style: 'destructive',
          onPress: async () => {
            try {
              await saveApiUrl('');
              await updateBaseUrl();
              disconnectRealtime();
              setApiUrl('');
              Alert.alert(t('setup.success'), t('setup.resetSuccess'));
            } catch (error) {
              Alert.alert(t('setup.error'), t('setup.resetFailed'));
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <LanguageSwitcher />
      <Text style={styles.h1}>{t('setup.title')}</Text>
      <Text style={styles.description}>{t('setup.description')}</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>{t('setup.apiUrl')}</Text>
        <TextInput
          placeholder={t('setup.urlPlaceholder')}
          value={apiUrl}
          onChangeText={setApiUrl}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholderTextColor="#999"
        />
        <Text style={styles.hint}>{t('setup.urlHint')}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title={loading ? t('setup.saving') : t('setup.save')}
          onPress={handleSave}
          disabled={loading}
        />
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title={t('setup.reset')}
          onPress={handleReset}
          color="#ff6b6b"
        />
      </View>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => {
          if (navigation.canGoBack()) {
            navigation.goBack();
          } else {
            navigation.replace('Login');
          }
        }}
      >
        <Text style={styles.backButtonText}>{t('setup.backToLogin')}</Text>
      </TouchableOpacity>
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
    marginBottom: 8,
    textAlign: 'center',
    color: '#000',
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    color: '#000',
    backgroundColor: '#fff',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
    fontStyle: 'italic',
  },
  buttonContainer: {
    marginBottom: 12,
  },
  backButton: {
    marginTop: 20,
    padding: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

