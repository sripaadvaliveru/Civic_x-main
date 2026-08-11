/**
 * API v1 - Issues Endpoints
 * Enhanced version with query filters, pagination, and standardized responses
 */

const express = require('express');
const router = express.Router();
const Issue = require('../../../models/Issue');
const { transformIssueForWebPortal } = require('../../../utils/transformIssue');
const { readLimiter, writeLimiter } = require('../../../middleware/rateLimit');
const { optionalApiKey } = require('../../../middleware/apiKey');

/**
 * @route   GET /api/v1/issues
 * @desc    Get all issues with filters and pagination
 * @access  Public (with optional API key)
 * @query   status, category, priority, department, from_date, to_date, lat, lng, radius, page, limit, sort
 */
router.get('/', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const {
            status,
            category,
            priority,
            department,
            from_date,
            to_date,
            lat,
            lng,
            radius = 5, // km
            page = 1,
            limit = 20,
            sort = 'createdAt:desc'
        } = req.query;

        // Build query filter
        const filter = {};

        if (status) filter.status = status;
        if (category) filter.category = category;
        if (priority) filter.priority = priority;
        if (department) filter.assignedDepartment = department;

        if (from_date || to_date) {
            filter.createdAt = {};
            if (from_date) filter.createdAt.$gte = new Date(from_date);
            if (to_date) filter.createdAt.$lte = new Date(to_date);
        }

        // Geographic filter (nearby issues)
        if (lat && lng) {
            const radiusInRadians = radius / 6371; // Earth radius in km
            filter['location.latitude'] = {
                $gte: parseFloat(lat) - radiusInRadians,
                $lte: parseFloat(lat) + radiusInRadians
            };
            filter['location.longitude'] = {
                $gte: parseFloat(lng) - radiusInRadians,
                $lte: parseFloat(lng) + radiusInRadians
            };
        }

        // Pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        // Sort
        const [sortField, sortOrder] = sort.split(':');
        const sortObj = { [sortField]: sortOrder === 'desc' ? -1 : 1 };

        // Execute query
        const [issues, total] = await Promise.all([
            Issue.find(filter)
                .populate('user', 'name email phone')
                .sort(sortObj)
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Issue.countDocuments(filter)
        ]);

        // Transform for response
        const transformedIssues = issues.map(transformIssueForWebPortal);

        res.successWithPagination(transformedIssues, {
            page: pageNum,
            limit: limitNum,
            total
        }, 'Issues retrieved successfully');
    } catch (error) {
        console.error('[API v1] Get issues error:', error);
        res.error('SERVER_ERROR', 'Error retrieving issues', 500);
    }
});

/**
 * @route   GET /api/v1/issues/map
 * @desc    Get lightweight issue locations for public map display
 * @access  Public (with optional API key)
 * @query   status, category, priority
 */
router.get('/map', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const { status, category, priority } = req.query;

        const filter = {};
        if (status) filter.status = status;
        if (category) filter.category = category;
        if (priority) filter.priority = priority;

        const issues = await Issue.find(filter)
            .select('_id description category priority status location createdAt assignedDepartment media.url media.type')
            .lean();

        const markers = issues
            .filter(i => i.location && i.location.latitude && i.location.longitude)
            .map(i => ({
                id: i._id.toString(),
                description: i.description,
                category: i.category || 'Other',
                priority: i.priority || 'Medium',
                status: i.status || 'Pending',
                department: i.assignedDepartment || null,
                lat: parseFloat(i.location.latitude),
                lng: parseFloat(i.location.longitude),
                address: i.location.address || '',
                createdAt: i.createdAt,
                image: (i.media || []).find(m => m.type === 'image')?.url || null
            }));

        res.success(markers, `${markers.length} issue location(s) retrieved`);
    } catch (error) {
        console.error('[API v1] Get map issues error:', error);
        res.error('SERVER_ERROR', 'Error retrieving map issues', 500);
    }
});

/**
 * @route   GET /api/v1/issues/category/:category
 * @desc    Get issues by category
 * @access  Public
 */
router.get('/category/:category', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const { page = 1, limit = 20 } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const [issues, total] = await Promise.all([
            Issue.find({ category: req.params.category })
                .populate('user', 'name email phone')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Issue.countDocuments({ category: req.params.category })
        ]);

        const transformed = issues.map(transformIssueForWebPortal);
        res.successWithPagination(transformed, {
            page: pageNum,
            limit: limitNum,
            total
        }, `Issues in category '${req.params.category}' retrieved successfully`);
    } catch (error) {
        console.error('[API v1] Get issues by category error:', error);
        res.error('SERVER_ERROR', 'Error retrieving issues', 500);
    }
});

/**
 * @route   GET /api/v1/issues/nearby
 * @desc    Get issues near a location
 * @access  Public
 * @query   lat, lng, radius (in km)
 */
router.get('/nearby', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const { lat, lng, radius = 5, page = 1, limit = 20 } = req.query;

        if (!lat || !lng) {
            return res.validationError([
                { field: 'lat', message: 'Latitude is required' },
                { field: 'lng', message: 'Longitude is required' }
            ]);
        }

        const radiusInRadians = parseFloat(radius) / 6371;
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lng);

        const filter = {
            'location.latitude': {
                $gte: latitude - radiusInRadians,
                $lte: latitude + radiusInRadians
            },
            'location.longitude': {
                $gte: longitude - radiusInRadians,
                $lte: longitude + radiusInRadians
            }
        };

        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const [issues, total] = await Promise.all([
            Issue.find(filter)
                .populate('user', 'name email phone')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean(),
            Issue.countDocuments(filter)
        ]);

        const transformed = issues.map(transformIssueForWebPortal);
        res.successWithPagination(transformed, {
            page: pageNum,
            limit: limitNum,
            total
        }, `Found ${total} issues within ${radius}km`);
    } catch (error) {
        console.error('[API v1] Get nearby issues error:', error);
        res.error('SERVER_ERROR', 'Error retrieving nearby issues', 500);
    }
});

/**
 * @route   GET /api/v1/issues/:id
 * @desc    Get single issue by ID
 * @access  Public (with optional API key)
 */
router.get('/:id', optionalApiKey, readLimiter, async (req, res) => {
    try {
        const issue = await Issue.findById(req.params.id)
            .populate('user', 'name email phone')
            .lean();

        if (!issue) {
            return res.notFound('Issue');
        }

        const transformed = transformIssueForWebPortal(issue);
        res.success(transformed, 'Issue retrieved successfully');
    } catch (error) {
        console.error('[API v1] Get issue error:', error);
        if (error.kind === 'ObjectId') {
            return res.error('INVALID_ID', 'Invalid issue ID', 400);
        }
        res.error('SERVER_ERROR', 'Error retrieving issue', 500);
    }
});

module.exports = router;
