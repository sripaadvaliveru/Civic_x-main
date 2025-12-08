import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import api from '../api/api';
import { saveToken, saveUser } from '../utils/auth';
import { connectRealtime } from '../utils/realtime';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const { t } = useLanguage();

  const login = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert(t('auth.loginFailed'), 'Please enter both email and password.');
    }

    try {
      const resp = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password
      });

      if (resp.data.requiresOtp) {
        Alert.alert('OTP Sent', 'Please check your email for the login OTP.');
        setShowOtpInput(true);
        return;
      }

      // Fallback for non-OTP flows (if any)
      await saveToken(resp.data.token);
      if (resp.data?.user) {
        await saveUser(resp.data.user);
        await connectRealtime(resp.data.user);
      }
      navigation.replace('Report');
    } catch (err) {
      console.warn('Login error:', err);
      const errorMessage = err?.response?.data?.message || err?.message || t('auth.checkCredentials');
      Alert.alert(t('auth.loginFailed'), errorMessage);
    }
  };

  const verifyOtp = async () => {
    if (!otp) return Alert.alert('Error', 'Please enter OTP');
    try {
      const resp = await api.post('/auth/verify-otp', {
        email: email.trim().toLowerCase(),
        otp
      });
      await saveToken(resp.data.token);
      if (resp.data?.user) {
        await saveUser(resp.data.user); // Ensure saveUser is imported
        await connectRealtime(resp.data.user);
      }
      navigation.replace('Report');
    } catch (err) {
      console.warn('OTP Verify error:', err);
      Alert.alert('Verification Failed', err?.response?.data?.message || 'Invalid OTP');
    }
  };

  if (showOtpInput) {
    return (
      <View style={styles.container}>
        <Text style={styles.h1}>Verify Login</Text>
        <Text style={{ textAlign: 'center', marginBottom: 20, color: '#666' }}>Enter the OTP sent to {email}</Text>
        <TextInput
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChangeText={setOtp}
          keyboardType="numeric"
          style={[styles.input, { textAlign: 'center', letterSpacing: 5, fontSize: 20 }]}
          maxLength={6}
          placeholderTextColor="#999"
        />
        <Button title="Verify OTP" onPress={verifyOtp} />
        <View style={{ height: 10 }} />
        <Button title="Back" onPress={() => setShowOtpInput(false)} color="#999" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LanguageSwitcher />
      <Text style={styles.h1}>{t('auth.login')}</Text>
      <TextInput
        placeholder={t('auth.email')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        style={styles.input}
        autoCapitalize="none"
        placeholderTextColor="#999"
      />
      <TextInput
        placeholder={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        placeholderTextColor="#999"
      />
      <Button title={t('auth.login')} onPress={login} />
      <View style={{ height: 10 }} />
      <Button title={t('auth.register')} onPress={() => navigation.navigate('Register')} />
      <View style={{ height: 10 }} />
      <Button
        title={t('auth.forgotPassword')}
        onPress={() => navigation.navigate('ForgotPassword')}
        color="#007AFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center', backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10, borderRadius: 6, color: '#000' },
  h1: { fontSize: 24, marginBottom: 16, textAlign: 'center', color: '#000', fontWeight: 'bold' }
});
