import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/Feather';
import { Button } from '../components/Button';
import { Card, StatCard } from '../components/Card';
import { COLORS, SPACING, TYPOGRAPHY, BORDERS } from '../theme';

export default function ModernHomeScreen({ navigation }) {
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState({ reports: 12, resolved: 8, points: 150 });
    const [recentIssues, setRecentIssues] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        // Mock data - replace with actual API call
        setRecentIssues([
            {
                id: '1',
                title: 'Pothole on MG Road',
                location: 'MG Road, Bangalore',
                status: 'pending',
                timestamp: '2h ago',
                image: 'https://picsum.photos/200/200?random=1',
            },
            {
                id: '2',
                title: 'Water Pipe Leakage',
                location: 'Brigade Road',
                status: 'in-progress',
                timestamp: '5h ago',
                image: 'https://picsum.photos/200/200?random=2',
            },
            {
                id: '3',
                title: 'Street Light Not Working',
                location: 'Indiranagar',
                status: 'resolved',
                timestamp: '1d ago',
                image: 'https://picsum.photos/200/200?random=3',
            },
        ]);
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
        setTimeout(() => setRefreshing(false), 1000);
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header with Gradient */}
            <LinearGradient
                colors={['#1E3A8A', '#1E40AF']}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <View>
                        <Text style={styles.greeting}>Hi, Rajesh! 👋</Text>
                        <Text style={styles.subtitle}>Let's improve our city</Text>
                    </View>
                    <TouchableOpacity style={styles.notificationButton}>
                        <Icon name="bell" size={24} color={COLORS.surface} />
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>3</Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Stats Cards */}
                <View style={styles.statsContainer}>
                    <StatCard
                        icon="file-text"
                        value={stats.reports}
                        label="Reports"
                        color={COLORS.primary}
                    />
                    <StatCard
                        icon="check-circle"
                        value={stats.resolved}
                        label="Resolved"
                        color={COLORS.success}
                    />
                    <StatCard
                        icon="star"
                        value={stats.points}
                        label="Points"
                        color={COLORS.purple}
                    />
                </View>

                {/* Report New Issue CTA */}
                <Button
                    title="Report New Issue"
                    onPress={() => navigation.navigate('Report')}
                    variant="success"
                    icon="plus-circle"
                    size="large"
                    fullWidth
                    style={styles.reportButton}
                />

                {/* Recent Issues Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Issues</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('MyIssues')}>
                            <Text style={styles.seeAll}>See All →</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Category Filters */}
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.categoryScroll}
                    >
                        <CategoryChip label="All" active />
                        <CategoryChip label="Roads" icon="navigation" />
                        <CategoryChip label="Water" icon="droplet" />
                        <CategoryChip label="Electricity" icon="zap" />
                        <CategoryChip label="Sanitation" icon="trash-2" />
                    </ScrollView>

                    {/* Issues List */}
                    {recentIssues.map((issue) => (
                        <Card
                            key={issue.id}
                            title={issue.title}
                            subtitle={`📍 ${issue.location}`}
                            description={issue.timestamp}
                            image={issue.image}
                            status={issue.status}
                            onPress={() =>
                                navigation.navigate('IssueDetail', { issueId: issue.id })
                            }
                        />
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}

// Category Chip Component
const CategoryChip = ({ label, icon, active = false }) => (
    <TouchableOpacity
        style={[styles.chip, active && styles.chipActive]}
        activeOpacity={0.7}
    >
        {icon && (
            <Icon
                name={icon}
                size={16}
                color={active ? COLORS.surface : COLORS.textSecondary}
                style={styles.chipIcon}
            />
        )}
        <Text style={[styles.chipText, active && styles.chipTextActive]}>
            {label}
        </Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        paddingTop: 60,
        paddingBottom: SPACING.xxxl,
        paddingHorizontal: SPACING.lg,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    greeting: {
        ...TYPOGRAPHY.h2,
        color: COLORS.surface,
        marginBottom: SPACING.xxs,
    },
    subtitle: {
        ...TYPOGRAPHY.body,
        color: 'rgba(255,255,255,0.85)',
    },
    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: COLORS.error,
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: SPACING.xxs,
    },
    badgeText: {
        ...TYPOGRAPHY.caption,
        color: COLORS.surface,
        fontSize: 10,
    },
    scrollView: {
        flex: 1,
        marginTop: -SPACING.xxl,
    },
    scrollContent: {
        paddingHorizontal: SPACING.lg,
        paddingBottom: SPACING.xxxl,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.lg,
        gap: SPACING.sm,
    },
    reportButton: {
        marginBottom: SPACING.xl,
    },
    section: {
        marginBottom: SPACING.lg,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    sectionTitle: {
        ...TYPOGRAPHY.h3,
        color: COLORS.textPrimary,
    },
    seeAll: {
        ...TYPOGRAPHY.body,
        color: COLORS.primary,
        fontWeight: '600',
    },
    categoryScroll: {
        marginBottom: SPACING.md,
        marginHorizontal: -SPACING.lg,
        paddingHorizontal: SPACING.lg,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.sm,
        borderRadius: BORDERS.radiusFull,
        backgroundColor: COLORS.surface,
        marginRight: SPACING.xs,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    chipActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    chipIcon: {
        marginRight: SPACING.xxs,
    },
    chipText: {
        ...TYPOGRAPHY.body,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    chipTextActive: {
        color: COLORS.surface,
    },
});
