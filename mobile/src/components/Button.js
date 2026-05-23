import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, SPACING, TYPOGRAPHY, SHADOWS, BORDERS, LAYOUT } from '../theme';

export const Button = ({
    title,
    onPress,
    variant = 'primary',
    size = 'medium',
    icon,
    iconPosition = 'left',
    loading = false,
    disabled = false,
    fullWidth = false,
    style,
}) => {
    const getButtonStyle = () => {
        const baseStyle = [styles.button, styles[`size_${size}`]];

        if (fullWidth) baseStyle.push(styles.fullWidth);
        if (disabled) baseStyle.push(styles.disabled);
        if (style) baseStyle.push(style);

        return baseStyle;
    };

    const getTextColor = () => {
        if (variant === 'secondary' || variant === 'outline') {
            return COLORS.primary;
        }
        return COLORS.surface;
    };

    const renderContent = () => (
        <View style={styles.content}>
            {loading ? (
                <ActivityIndicator color={getTextColor()} size="small" />
            ) : (
                <>
                    {icon && iconPosition === 'left' && (
                        <Icon name={icon} size={20} color={getTextColor()} style={styles.iconLeft} />
                    )}
                    <Text style={[styles.text, styles[`text_${size}`], { color: getTextColor() }]}>
                        {title}
                    </Text>
                    {icon && iconPosition === 'right' && (
                        <Icon name={icon} size={20} color={getTextColor()} style={styles.iconRight} />
                    )}
                </>
            )}
        </View>
    );

    if (variant === 'primary' || variant === 'success') {
        const colors = variant === 'primary' ? ['#1E40AF', '#3B82F6'] : ['#059669', '#10B981'];

        return (
            <TouchableOpacity
                onPress={onPress}
                disabled={disabled || loading}
                activeOpacity={0.8}
                style={getButtonStyle()}
            >
                <LinearGradient
                    colors={colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.gradient}
                >
                    {renderContent()}
                </LinearGradient>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
            style={[getButtonStyle(), styles[variant]]}
        >
            {renderContent()}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: BORDERS.radiusMd,
        overflow: 'hidden',
        ...SHADOWS.md,
    },
    gradient: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        ...TYPOGRAPHY.button,
    },
    size_small: {
        height: LAYOUT.buttonHeight.small,
        paddingHorizontal: SPACING.md,
    },
    text_small: {
        fontSize: 13,
    },
    size_medium: {
        height: LAYOUT.buttonHeight.medium,
        paddingHorizontal: SPACING.lg,
    },
    size_large: {
        height: LAYOUT.buttonHeight.large,
        paddingHorizontal: SPACING.xl,
    },
    text_large: {
        ...TYPOGRAPHY.buttonLarge,
    },
    secondary: {
        backgroundColor: COLORS.surface,
        borderWidth: BORDERS.widthBold,
        borderColor: COLORS.primary,
    },
    outline: {
        backgroundColor: 'transparent',
        borderWidth: BORDERS.widthBold,
        borderColor: COLORS.primary,
    },
    danger: {
        backgroundColor: COLORS.error,
    },
    disabled: {
        opacity: 0.5,
        ...SHADOWS.none,
    },
    fullWidth: {
        width: '100%',
    },
    iconLeft: {
        marginRight: SPACING.xs,
    },
    iconRight: {
        marginLeft: SPACING.xs,
    },
});
