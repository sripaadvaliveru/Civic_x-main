import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView } from 'react-native';
import api from '../api/api';
import { saveToken } from '../utils/auth';
import { connectRealtime } from '../utils/realtime';
import { useLanguage } from '../context/LanguageContext';
import LanguageSwitcher from '../components/LanguageSwitcher';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const { t } = useLanguage();

  const register = async () => {
    if (!name || !age || !phone || !email || !password) {
      return Alert.alert(t('auth.register'), t('auth.allFieldsRequired'));
    }
    const numericAge = Number(age);
    if (Number.isNaN(numericAge) || numericAge <= 0) {
      return Alert.alert(t('auth.invalidAgeTitle'), t('auth.invalidAgeMessage'));
    }

    // Validate Gmail
    const normalizedEmail = email.trim().toLowerCase();
    const emailDomain = normalizedEmail.split('@')[1];
    const gmailDomains = ['gmail.com', 'googlemail.com'];
    if (!gmailDomains.includes(emailDomain)) {
      return Alert.alert(t('auth.gmailOnly'), t('auth.gmailOnlyMessage'));
    }

    const payload = {
      name: name.trim(),
      age: numericAge,
      phone: phone.trim(),
      email: normalizedEmail,
      password,
    };
    try {
      await api.post('/auth/register', payload);
      Alert.alert('Success', 'OTP sent to your email. Please verify.');
      setShowOtpInput(true);
    } catch (err) {
      console.warn('Register error:', err);
      const errorMessage = err?.response?.data?.message || err?.message || t('auth.checkCredentials');
      Alert.alert(t('auth.registerFailed'), errorMessage);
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
        // await saveUser(resp.data.user); // Assuming saveUser exists or we just rely on token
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
        <Text style={styles.h1}>Verify Email</Text>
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
    <ScrollView contentContainerStyle={styles.container}>
      <LanguageSwitcher />
      <Text style={styles.h1}>{t('auth.register')}</Text>
      <TextInput placeholder={t('auth.name')} value={name} onChangeText={setName} style={styles.input} placeholderTextColor="#999" />
      <TextInput placeholder={t('auth.age')} value={age} onChangeText={setAge} keyboardType="numeric" style={styles.input} placeholderTextColor="#999" />
      <TextInput placeholder={t('auth.phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} placeholderTextColor="#999" />
      <TextInput placeholder={t('auth.email')} value={email} onChangeText={setEmail} keyboardType="email-address" style={styles.input} autoCapitalize="none" placeholderTextColor="#999" />
      <TextInput placeholder={t('auth.password')} value={password} onChangeText={setPassword} secureTextEntry style={styles.input} placeholderTextColor="#999" />
      <Button title={t('auth.register')} onPress={register} />
      <View style={{ height: 10 }} />
      <Button title={t('auth.haveAccount')} onPress={() => navigation.navigate('Login')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flexGrow: 1, justifyContent: 'center', backgroundColor: '#fff' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10, borderRadius: 6, color: '#000' },
  h1: { fontSize: 24, marginBottom: 16, textAlign: 'center', color: '#000', fontWeight: 'bold' }
});
