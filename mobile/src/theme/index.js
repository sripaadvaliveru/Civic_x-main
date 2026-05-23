// Complete Design System Theme
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const COLORS = {
    // Primary
    primary: '#1E40AF',
    primaryLight: '#3B82F6',
    primaryDark: '#1E3A8A',

    // Semantic
    success: '#10B981',
    successLight: '#34D399',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#06B6D4',

    // Neutral
    background: '#F9FAFB',
    surface: '#FFFFFF',
    border: '#E5E7EB',
    divider: '#F3F4F6',

    // Text
    textPrimary: '#111827',
    textSecondary: '#6B7280',
    textTertiary: '#9CA3AF',
    textDisabled: '#D1D5DB',

    // Status badges
    pendingBg: '#FEF3C7',
    pendingText: '#92400E',
    activeBg: '#DBEAFE',
    activeText: '#1E40AF',
    resolvedBg: '#D1FAE5',
    resolvedText: '#065F46',
    rejectedBg: '#FEE2E2',
    rejectedText: '#991B1B',

    // Accent
    purple: '#8B5CF6',
    pink: '#EC4899',
    teal: '#14B8A6',
};

export const SPACING = {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
    xxxl: 64,
};

export const TYPOGRAPHY = {
    h1: {
        fontSize: 32,
        fontWeight: '700',
        lineHeight: 38,
        letterSpacing: -0.5,
    },
    h2: {
        fontSize: 24,
        fontWeight: '600',
        lineHeight: 29,
        letterSpacing: -0.3,
    },
    h3: {
        fontSize: 20,
        fontWeight: '600',
        lineHeight: 24,
    },
    h4: {
        fontSize: 18,
        fontWeight: '500',
        lineHeight: 22,
    },
    bodyLarge: {
        fontSize: 16,
        fontWeight: '400',
        lineHeight: 24,
    },
    body: {
        fontSize: 14,
        fontWeight: '400',
        lineHeight: 21,
    },
    bodySmall: {
        fontSize: 12,
        fontWeight: '400',
        lineHeight: 17,
    },
    buttonLarge: {
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    button: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.3,
    },
    caption: {
        fontSize: 11,
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
};

export const SHADOWS = {
    none: {
        shadowColor: 'transparent',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0,
        shadowRadius: 0,
        elevation: 0,
    },
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
};

export const BORDERS = {
    radiusSm: 6,
    radiusMd: 12,
    radiusLg: 16,
    radiusXl: 24,
    radiusFull: 9999,
    width: 1,
    widthBold: 2,
};

export const LAYOUT = {
    screenWidth: width,
    screenHeight: height,
    headerHeight: 60,
    bottomNavHeight: 60,
    cardHeight: 120,
    buttonHeight: {
        small: 40,
        medium: 48,
        large: 56,
    },
    inputHeight: 48,
};

export const GRADIENTS = {
    primary: ['#1E40AF', '#3B82F6'],
    success: ['#059669', '#10B981'],
    header: ['#1E3A8A', '#1E40AF'],
    purple: ['#8B5CF6', '#A78BFA'],
};

export default {
    COLORS,
    SPACING,
    TYPOGRAPHY,
    SHADOWS,
    BORDERS,
    LAYOUT,
    GRADIENTS,
};
