import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import api from '../api/api';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function ResetPasswordScreen({ navigation }) {
  const route = useRoute();
  
  // Get token from route params or URL query (for web)
  let token = route.params?.token;
  if (!token && Platform.OS === 'web' && typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    token = urlParams.get('token');
  }
  
  const [tokenInput, setTokenInput] = useState(token || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();
  
  // Use tokenInput if token from route is not available
  const activeToken = token || tokenInput;

  const handleResetPassword = async () => {
    const finalToken = activeToken?.trim();
    if (!finalToken) {
      return Alert.alert(t('auth.resetPasswordTitle'), 'Please enter the reset token from your email.');
    }

    if (!password || password.length < 6) {
      return Alert.alert(t('auth.resetPasswordTitle'), 'Password must be at least 6 characters long.');
    }

    if (password !== confirmPassword) {
      return Alert.alert(t('auth.resetPasswordTitle'), t('auth.passwordsDoNotMatch'));
    }

    try {
      setLoading(true);
      await api.post('/auth/reset-password', { token: finalToken, password });
      Alert.alert(
        t('auth.passwordResetSuccess'),
        t('auth.passwordResetSuccessMessage'),
        [
          {
            text: t('common.ok'),
            onPress: () => navigation.replace('Login'),
          },
        ]
      );
    } catch (err) {
      console.warn(err);
      Alert.alert(
        t('auth.resetPasswordTitle'),
        err?.response?.data?.message || t('auth.registerFailed')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <LanguageSwitcher />
      <Text style={styles.h1}>{t('auth.resetPasswordTitle')}</Text>
      <Text style={styles.description}>{t('auth.resetPasswordDescription')}</Text>
      
      {!token && (
        <>
          <Text style={styles.label}>{t('auth.resetToken')}</Text>
          <TextInput
            placeholder={t('auth.enterTokenPlaceholder')}
            value={tokenInput}
            onChangeText={setTokenInput}
            style={styles.input}
            autoCapitalize="none"
            placeholderTextColor="#999"
            editable={!loading}
          />
          <Text style={styles.hint}>{t('auth.tokenHint')}</Text>
        </>
      )}
      
      <Text style={styles.label}>{t('auth.newPassword')}</Text>
      <TextInput
        placeholder={t('auth.newPassword')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        placeholderTextColor="#999"
        editable={!loading}
      />
      
      <Text style={styles.label}>{t('auth.confirmPassword')}</Text>
      <TextInput
        placeholder={t('auth.confirmPassword')}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        style={styles.input}
        placeholderTextColor="#999"
        editable={!loading}
      />
      
      <Button
        title={loading ? t('setup.saving') : t('auth.resetPassword')}
        onPress={handleResetPassword}
        disabled={loading}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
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
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 16,
    borderRadius: 6,
    color: '#000',
    backgroundColor: '#fff',
  },
  errorText: {
    fontSize: 16,
    color: '#ff0000',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    marginTop: 8,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginBottom: 16,
    fontStyle: 'italic',
  },
});

