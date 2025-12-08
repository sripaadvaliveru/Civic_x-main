import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView, TouchableOpacity } from 'react-native';
import api from '../api/api';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useLanguage();

  const handleSendResetLink = async () => {
    if (!email.trim()) {
      return Alert.alert(t('auth.forgotPasswordTitle'), t('auth.email') + ' ' + t('common.ok'));
    }

    // Validate Gmail
    const emailDomain = email.trim().toLowerCase().split('@')[1];
    const gmailDomains = ['gmail.com', 'googlemail.com'];
    if (!gmailDomains.includes(emailDomain)) {
      return Alert.alert(t('auth.gmailOnly'), t('auth.gmailOnlyMessage'));
    }

    try {
      setLoading(true);
      const response = await api.post('/auth/forgot-password', { email: email.trim().toLowerCase() });
      Alert.alert(
        t('auth.resetLinkSent'),
        t('auth.resetLinkSentMessage'),
        [
          {
            text: t('common.ok'),
            onPress: () => navigation.navigate('Login'),
          },
        ]
      );
    } catch (err) {
      console.warn(err);
      Alert.alert(
        t('auth.forgotPasswordTitle'),
        err?.response?.data?.message || t('auth.registerFailed')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <LanguageSwitcher />
      <Text style={styles.h1}>{t('auth.forgotPasswordTitle')}</Text>
      <Text style={styles.description}>{t('auth.forgotPasswordDescription')}</Text>
      
      <TextInput
        placeholder={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        style={styles.input}
        autoCapitalize="none"
        placeholderTextColor="#999"
        editable={!loading}
      />
      
      <Button
        title={loading ? t('setup.saving') : t('auth.sendResetLink')}
        onPress={handleSendResetLink}
        disabled={loading}
      />
      
      <View style={{ height: 20 }} />
      
      <Text style={styles.divider}>━━━━━━━━━━━━━━━━━━━━</Text>
      <Text style={styles.orText}>{t('common.or')}</Text>
      
      <Button
        title={t('auth.enterToken')}
        onPress={() => navigation.navigate('ResetPassword', { token: null })}
        color="#666"
      />
      
      <View style={{ height: 10 }} />
      
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.backLink}>{t('common.cancel')}</Text>
      </TouchableOpacity>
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
  backLink: {
    color: '#007AFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 10,
  },
  divider: {
    textAlign: 'center',
    color: '#ccc',
    marginVertical: 20,
  },
  orText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 14,
    marginBottom: 10,
  },
});

