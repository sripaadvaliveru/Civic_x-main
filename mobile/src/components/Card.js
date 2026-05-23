import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { COLORS, SPACING, TYPOGRAPHY, SHADOWS, BORDERS } from '../theme';

export const Card = ({
    title,
    subtitle,
    description,
    image,
    status,
    icon,
    iconColor,
    onPress,
    children,
    style,
}) => {
    const getBadgeStyle = () => {
        switch (status) {
            case 'pending':
                return { backgroundColor: COLORS.pendingBg, color: COLORS.pendingText };
            case 'active':
            case 'in-progress':
                return { backgroundColor: COLORS.activeBg, color: COLORS.activeText };
            case 'resolved':
                return { backgroundColor: COLORS.resolvedBg, color: COLORS.resolvedText };
            case 'rejected':
                return { backgroundColor: COLORS.rejectedBg, color: COLORS.rejectedText };
            default:
                return { backgroundColor: COLORS.divider, color: COLORS.textSecondary };
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'pending':
                return 'PENDING';
            case 'active':
            case 'in-progress':
                return 'IN PROGRESS';
            case 'resolved':
                return 'RESOLVED';
            case 'rejected':
                return 'REJECTED';
            default:
                return status?.toUpperCase();
        }
    };

    const CardContent = (
        <View style={[styles.card, style]}>
            {image && (
                <Image source={{ uri: image }} style={styles.image} resizeMode="cover" />
            )}

            <View style={styles.content}>
                <View style={styles.header}>
                    {icon && (
                        <View style={[styles.iconContainer, { backgroundColor: iconColor || COLORS.primary + '20' }]}>
                            <Icon name={icon} size={24} color={iconColor || COLORS.primary} />
                        </View>
                    )}

                    <View style={styles.headerText}>
                        {title && <Text style={styles.title} numberOfLines={2}>{title}</Text>}
                        {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
                    </View>

                    {status && (
                        <View style={[styles.badge, { backgroundColor: getBadgeStyle().backgroundColor }]}>
                            <Text style={[styles.badgeText, { color: getBadgeStyle().color }]}>
                                {getStatusText()}
                            </Text>
                        </View>
                    )}
                </View>

                {description && (
                    <Text style={styles.description} numberOfLines={2}>
                        {description}
                    </Text>
                )}

                {children}
            </View>

            {onPress && (
                <Icon name="chevron-right" size={20} color={COLORS.textTertiary} style={styles.chevron} />
            )}
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
                {CardContent}
            </TouchableOpacity>
        );
    }

    return CardContent;
};

export const StatCard = ({ icon, value, label, color = COLORS.primary, onPress }) => {
    const Content = (
        <View style={[styles.statCard, onPress && styles.statCardClickable]}>
            <View style={[styles.statIconContainer, { backgroundColor: color + '15' }]}>
                <Icon name={icon} size={28} color={color} />
            </View>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
                {Content}
            </TouchableOpacity>
        );
    }

    return Content;
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: COLORS.surface,
        borderRadius: BORDERS.radiusLg,
        padding: SPACING.md,
        marginBottom: SPACING.md,
        flexDirection: 'row',
        alignItems: 'center',
        ...SHADOWS.md,
    },
    image: {
        width: 80,
        height: 80,
        borderRadius: BORDERS.radiusMd,
        marginRight: SPACING.md,
    },
    content: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: SPACING.xs,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: BORDERS.radiusMd,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.sm,
    },
    headerText: {
        flex: 1,
    },
    title: {
        ...TYPOGRAPHY.h4,
        color: COLORS.textPrimary,
        marginBottom: SPACING.xxs,
    },
    subtitle: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.textSecondary,
    },
    description: {
        ...TYPOGRAPHY.body,
        color: COLORS.textSecondary,
        marginTop: SPACING.xs,
    },
    badge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: SPACING.xxs,
        borderRadius: BORDERS.radiusSm,
        marginLeft: SPACING.xs,
    },
    badgeText: {
        ...TYPOGRAPHY.caption,
        fontWeight: '600',
    },
    chevron: {
        marginLeft: SPACING.xs,
    },

    // Stat Card
    statCard: {
        backgroundColor: COLORS.surface,
        borderRadius: BORDERS.radiusLg,
        padding: SPACING.lg,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 110,
        ...SHADOWS.sm,
    },
    statCardClickable: {
        ...SHADOWS.md,
    },
    statIconContainer: {
        width: 56,
        height: 56,
        borderRadius: BORDERS.radiusFull,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    statValue: {
        ...TYPOGRAPHY.h2,
        color: COLORS.textPrimary,
        fontWeight: '700',
        marginBottom: SPACING.xxs,
    },
    statLabel: {
        ...TYPOGRAPHY.bodySmall,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
});
