import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, SPACING, TYPOGRAPHY, BORDERS } from '../theme';

export const Input = ({
    label,
    value,
    onChangeText,
    placeholder,
    icon,
    rightIcon,
    onRightIconPress,
    error,
    secureTextEntry,
    multiline = false,
    numberOfLines = 1,
    keyboardType = 'default',
    autoCapitalize = 'sentences',
    editable = true,
    required = false,
    maxLength,
    style,
}) => {
    const [isFocused, setIsFocused] = useState(false);

    const getBorderColor = () => {
        if (error) return COLORS.error;
        if (isFocused) return COLORS.primary;
        return COLORS.border;
    };

    const getBackgroundColor = () => {
        if (!editable) return COLORS.divider;
        if (isFocused) return COLORS.surface;
        return COLORS.background;
    };

    return (
        <View style={[styles.container, style]}>
            {label && (
                <View style={styles.labelContainer}>
                    <Text style={styles.label}>{label}</Text>
                    {required && <Text style={styles.required}>*</Text>}
                </View>
            )}

            <View
                style={[
                    styles.inputContainer,
                    {
                        borderColor: getBorderColor(),
                        backgroundColor: getBackgroundColor(),
                        borderWidth: isFocused ? 2 : 1,
                    },
                    multiline && styles.multilineContainer,
                ]}
            >
                {icon && (
                    <Icon
                        name={icon}
                        size={20}
                        color={isFocused ? COLORS.primary : COLORS.textTertiary}
                        style={styles.leftIcon}
                    />
                )}

                <TextInput
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={COLORS.textTertiary}
                    secureTextEntry={secureTextEntry}
                    multiline={multiline}
                    numberOfLines={numberOfLines}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    editable={editable}
                    maxLength={maxLength}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    style={[
                        styles.input,
                        multiline && styles.multilineInput,
                        icon && styles.inputWithLeftIcon,
                    ]}
                />

                {rightIcon && (
                    <TouchableOpacity onPress={onRightIconPress} style={styles.rightIconContainer}>
                        <Icon
                            name={rightIcon}
                            size={20}
                            color={COLORS.textTertiary}
                        />
                    </TouchableOpacity>
                )}

                {maxLength && value && (
                    <Text style={styles.charCount}>
                        {value.length}/{maxLength}
                    </Text>
                )}
            </View>

            {error && (
                <View style={styles.errorContainer}>
                    <Icon name="alert-circle" size={14} color={COLORS.error} />
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: SPACING.md,
    },
    labelContainer: {
        flexDirection: 'row',
        marginBottom: SPACING.xs,
    },
    label: {
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
        fontWeight: '500',
    },
    required: {
        color: COLORS.error,
        marginLeft: SPACING.xxs,
        ...TYPOGRAPHY.body,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: BORDERS.radiusMd,
        paddingHorizontal: SPACING.md,
        minHeight: 48,
    },
    multilineContainer: {
        minHeight: 100,
        paddingVertical: SPACING.sm,
        alignItems: 'flex-start',
    },
    input: {
        flex: 1,
        ...TYPOGRAPHY.body,
        color: COLORS.textPrimary,
        paddingVertical: SPACING.sm,
    },
    multilineInput: {
        textAlignVertical: 'top',
        paddingTop: SPACING.xs,
    },
    inputWithLeftIcon: {
        paddingLeft: SPACING.xs,
    },
    leftIcon: {
        marginRight: SPACING.xxs,
    },
    rightIconContainer: {
        padding: SPACING.xs,
    },
    charCount: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.textTertiary,
        marginLeft: SPACING.xs,
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: SPACING.xs,
    },
    errorText: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.error,
        marginLeft: SPACING.xxs,
    },
});
