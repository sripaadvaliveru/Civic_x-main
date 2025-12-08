/**
 * API v1 - Analytics Endpoints
 * Provides statistics, trends, and insights
 */

const express = require('express');
const router = express.Router();
const Issue = require('../../../models/Issue');
const { readLimiter } = require('../../../middleware/rateLimit');
const { optionalApiKey } = require('../../../middleware/apiKey');

/**
 * @route   GET /api/v1/analytics/stats
 * @desc    Get overall statistics
 * @access  Public
 */
router.get('/stats', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const [
            totalIssues,
            statusCounts,
            categoryCounts,
            priorityCounts,
            avgResolutionTime
        ] = await Promise.all([
            // Total issues
            Issue.countDocuments(),

            // Status breakdown
            Issue.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } }
            ]),

            // Category breakdown
            Issue.aggregate([
                { $group: { _id: '$category', count: { $sum: 1 } } }
            ]),

            // Priority breakdown
            Issue.aggregate([
                { $group: { _id: '$priority', count: { $sum: 1 } } }
            ]),

            // Average resolution time (for resolved issues)
            Issue.aggregate([
                { $match: { status: 'Resolved' } },
                {
                    $project: {
                        resolutionTime: {
                            $subtract: ['$updatedAt', '$createdAt']
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        avgTime: { $avg: '$resolutionTime' }
                    }
                }
            ])
        ]);

        const stats = {
            total: totalIssues,
            byStatus: statusCounts.reduce((acc, item) => {
                acc[item._id || 'unknown'] = item.count;
                return acc;
            }, {}),
            byCategory: categoryCounts.reduce((acc, item) => {
                acc[item._id || 'unknown'] = item.count;
                return acc;
            }, {}),
            byPriority: priorityCounts.reduce((acc, item) => {
                acc[item._id || 'unknown'] = item.count;
                return acc;
            }, {}),
            avgResolutionTimeMs: avgResolutionTime[0]?.avgTime || 0,
            avgResolutionTimeHours: avgResolutionTime[0]?.avgTime
                ? Math.round(avgResolutionTime[0].avgTime / (1000 * 60 * 60))
                : 0
        };

        res.success(stats, 'Statistics retrieved successfully');
    } catch (error) {
        console.error('[API v1] Get stats error:', error);
        res.error('SERVER_ERROR', 'Error retrieving statistics', 500);
    }
});

/**
 * @route   GET /api/v1/analytics/trends
 * @desc    Get time-based trends
 * @access  Public
 * @query   period (day|week|month|year), from_date, to_date
 */
router.get('/trends', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const { period = 'day', from_date, to_date } = req.query;

        const matchStage = {};
        if (from_date || to_date) {
            matchStage.createdAt = {};
            if (from_date) matchStage.createdAt.$gte = new Date(from_date);
            if (to_date) matchStage.createdAt.$lte = new Date(to_date);
        }

        // Group by time period
        const groupFormat = {
            day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            week: { $dateToString: { format: '%Y-W%V', date: '$createdAt' } },
            month: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            year: { $dateToString: { format: '%Y', date: '$createdAt' } }
        };

        const trends = await Issue.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: groupFormat[period] || groupFormat.day,
                    count: { $sum: 1 },
                    resolved: {
                        $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] }
                    }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.success({
            period,
            data: trends.map(t => ({
                date: t._id,
                total: t.count,
                resolved: t.resolved,
                pending: t.pending,
                resolutionRate: t.count > 0 ? ((t.resolved / t.count) * 100).toFixed(2) : 0
            }))
        }, 'Trends retrieved successfully');
    } catch (error) {
        console.error('[API v1] Get trends error:', error);
        res.error('SERVER_ERROR', 'Error retrieving trends', 500);
    }
});

/**
 * @route   GET /api/v1/analytics/heatmap
 * @desc    Get geographic distribution of issues
 * @access  Public
 */
router.get('/heatmap', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const issues = await Issue.find({
            'location.latitude': { $exists: true },
            'location.longitude': { $exists: true }
        })
            .select('location.latitude location.longitude status category priority')
            .lean();

        const heatmap = issues.map(issue => ({
            lat: issue.location.latitude,
            lng: issue.location.longitude,
            status: issue.status,
            category: issue.category,
            priority: issue.priority
        }));

        res.success({
            points: heatmap,
            count: heatmap.length
        }, 'Heatmap data retrieved successfully');
    } catch (error) {
        console.error('[API v1] Get heatmap error:', error);
        res.error('SERVER_ERROR', 'Error retrieving heatmap data', 500);
    }
});

/**
 * @route   GET /api/v1/analytics/department
 * @desc    Get department-wise statistics
 * @access  Public
 */
router.get('/department', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const deptStats = await Issue.aggregate([
            { $match: { assignedDepartment: { $exists: true, $ne: null } } },
            {
                $group: {
                    _id: '$assignedDepartment',
                    total: { $sum: 1 },
                    resolved: {
                        $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] }
                    },
                    inProgress: {
                        $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] }
                    }
                }
            },
            { $sort: { total: -1 } }
        ]);

        res.success(deptStats.map(dept => ({
            department: dept._id,
            total: dept.total,
            resolved: dept.resolved,
            pending: dept.pending,
            inProgress: dept.inProgress,
            resolutionRate: dept.total > 0
                ? ((dept.resolved / dept.total) * 100).toFixed(2)
                : 0
        })), 'Department statistics retrieved successfully');
    } catch (error) {
        console.error('[API v1] Get department stats error:', error);
        res.error('SERVER_ERROR', 'Error retrieving department statistics', 500);
    }
});

module.exports = router;
