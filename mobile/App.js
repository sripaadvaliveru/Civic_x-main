import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LanguageProvider } from './src/context/LanguageContext';
import { subscribeToIssueEvents } from './src/utils/realtime';
import { registerDevice } from './src/utils/deviceVerification';

// Original screens
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ReportScreen from './src/screens/ReportScreen';
import MyIssuesScreen from './src/screens/MyIssuesScreen';
import IssueDetailScreen from './src/screens/IssueDetailScreen';
import SetupScreen from './src/screens/SetupScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import RouteTrackingScreen from './src/screens/RouteTrackingScreen';

// ✨ NEW MODERN UI SCREENS
import ModernLoginScreen from './src/screens/ModernLoginScreen';
import ModernHomeScreen from './src/screens/ModernHomeScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    // Subscribe to realtime events
    const unsubscribe = subscribeToIssueEvents((payload) => {
      if (!payload) return;
      Alert.alert(
        payload.title || 'Issue update',
        payload.message || 'An update is available.'
      );
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return (
    <LanguageProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="ModernLogin" screenOptions={{ headerShown: false }}>
          {/* ✨ NEW MODERN UI SCREENS */}
          <Stack.Screen name="ModernLogin" component={ModernLoginScreen} />
          <Stack.Screen name="ModernHome" component={ModernHomeScreen} />

          {/* Original screens */}
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          <Stack.Screen name="Setup" component={SetupScreen} />
          <Stack.Screen name="Report" component={ReportScreen} />
          <Stack.Screen name="MyIssues" component={MyIssuesScreen} />
          <Stack.Screen name="IssueDetail" component={IssueDetailScreen} />
          <Stack.Screen name="RouteTracking" component={RouteTrackingScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </LanguageProvider>
  );
}
