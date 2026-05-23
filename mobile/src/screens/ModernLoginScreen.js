import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { COLORS, SPACING, TYPOGRAPHY, LAYOUT } from '../theme';

export default function ModernLoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleLogin = async () => {
        // Validate
        const newErrors = {};
        if (!email) newErrors.email = 'Email is required';
        if (!password) newErrors.password = 'Password is required';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setLoading(true);
        // Add your login logic here
        setTimeout(() => {
            setLoading(false);
            navigation.navigate('ModernHome');
        }, 1500);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <LinearGradient
                colors={['#1E3A8A', '#1E40AF', '#3B82F6']}
                style={styles.headerGradient}
            >
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <View style={styles.logo}>
                            <Icon name="map-pin" size={40} color={COLORS.surface} />
                        </View>
                        <Text style={styles.appName}>Civic Connect</Text>
                        <Text style={styles.tagline}>Report. Track. Resolve.</Text>
                    </View>
                </View>
            </LinearGradient>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.formCard}>
                        <Text style={styles.welcomeText}>Welcome Back!</Text>
                        <Text style={styles.subtitle}>Sign in to continue</Text>

                        <View style={styles.form}>
                            <Input
                                label="Email or Phone"
                                value={email}
                                onChangeText={(text) => {
                                    setEmail(text);
                                    setErrors({ ...errors, email: null });
                                }}
                                placeholder="Enter your email or phone"
                                icon="mail"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                error={errors.email}
                                required
                            />

                            <Input
                                label="Password"
                                value={password}
                                onChangeText={(text) => {
                                    setPassword(text);
                                    setErrors({ ...errors, password: null });
                                }}
                                placeholder="Enter your password"
                                icon="lock"
                                secureTextEntry={!showPassword}
                                rightIcon={showPassword ? 'eye-off' : 'eye'}
                                onRightIconPress={() => setShowPassword(!showPassword)}
                                error={errors.password}
                                required
                            />

                            <TouchableOpacity
                                onPress={() => navigation.navigate('ForgotPassword')}
                                style={styles.forgotPassword}
                            >
                                <Text style={styles.forgotText}>Forgot Password?</Text>
                            </TouchableOpacity>

                            <Button
                                title="Login"
                                onPress={handleLogin}
                                loading={loading}
                                fullWidth
                                icon="log-in"
                                size="large"
                                style={styles.loginButton}
                            />

                            <View style={styles.divider}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>OR</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            <Button
                                title="Continue with Google"
                                onPress={() => { }}
                                variant="secondary"
                                fullWidth
                                icon="chrome"
                                size="medium"
                            />
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Don't have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                                <Text style={styles.signupLink}>Sign Up</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    headerGradient: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: SPACING.xxxl,
    },
    header: {
        alignItems: 'center',
        paddingHorizontal: SPACING.lg,
    },
    logoContainer: {
        alignItems: 'center',
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    appName: {
        ...TYPOGRAPHY.h1,
        color: COLORS.surface,
        marginBottom: SPACING.xs,
    },
    tagline: {
        ...TYPOGRAPHY.body,
        color: 'rgba(255,255,255,0.9)',
    },
    keyboardView: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    formCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: SPACING.xl,
        borderTopRightRadius: SPACING.xl,
        marginTop: -SPACING.lg,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.xxl,
    },
    welcomeText: {
        ...TYPOGRAPHY.h2,
        color: COLORS.textPrimary,
        textAlign: 'center',
        marginBottom: SPACING.xxs,
    },
    subtitle: {
        ...TYPOGRAPHY.body,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SPACING.xl,
    },
    form: {
        marginBottom: SPACING.lg,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: SPACING.lg,
        marginTop: -SPACING.xs,
    },
    forgotText: {
        ...TYPOGRAPHY.body,
        color: COLORS.primary,
        fontWeight: '500',
    },
    loginButton: {
        marginBottom: SPACING.lg,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: SPACING.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: COLORS.border,
    },
    dividerText: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.textTertiary,
        marginHorizontal: SPACING.md,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SPACING.xl,
    },
    footerText: {
        ...TYPOGRAPHY.body,
        color: COLORS.textSecondary,
    },
    signupLink: {
        ...TYPOGRAPHY.body,
        color: COLORS.primary,
        fontWeight: '600',
    },
});
