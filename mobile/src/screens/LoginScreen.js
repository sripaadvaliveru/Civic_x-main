import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import api, { setToken } from '../api/api';
import { saveToken, saveUser } from '../utils/auth';
import { connectRealtime } from '../utils/realtime';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const { t } = useLanguage();

  // Timer countdown effect
  useEffect(() => {
    let interval;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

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
        setResendTimer(60); // Start 60 second countdown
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

      // Save token to storage AND set it in API client immediately
      await saveToken(resp.data.token);
      await setToken(resp.data.token); // Ensure API client has the token now

      if (resp.data?.user) {
        await saveUser(resp.data.user);
        await connectRealtime(resp.data.user);
      }

      navigation.replace('Report');
    } catch (err) {
      console.warn('OTP Verify error:', err);
      Alert.alert('Verification Failed', err?.response?.data?.message || 'Invalid OTP');
    }
  };

  const resendOTP = async () => {
    if (isResending || resendTimer > 0) return;

    setIsResending(true);
    try {
      await api.post('/auth/resend-otp', {
        email: email.trim().toLowerCase()
      });
      Alert.alert('Success', 'OTP has been resent to your email');
      setResendTimer(60); // Reset timer to 60 seconds
      setOtp(''); // Clear OTP input
    } catch (err) {
      console.warn('Resend OTP error:', err);
      const errorMessage = err?.response?.data?.message || 'Failed to resend OTP. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setIsResending(false);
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
        <View style={{ height: 12 }} />

        {/* Resend OTP Button */}
        <TouchableOpacity
          onPress={resendOTP}
          disabled={resendTimer > 0 || isResending}
          style={{
            padding: 12,
            backgroundColor: resendTimer > 0 ? '#e0e0e0' : '#007AFF',
            borderRadius: 8,
            alignItems: 'center',
            marginBottom: 10
          }}
        >
          <Text style={{ color: resendTimer > 0 ? '#999' : '#fff', fontWeight: '600' }}>
            {isResending ? 'Resending...' : resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
          </Text>
        </TouchableOpacity>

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
