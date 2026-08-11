const express = require('express');
const router = express.Router();
const responseFormatter = require('../../../middleware/responseFormatter');

// Apply response formatter to all v1 routes
router.use(responseFormatter);

// Import route modules
const issuesRouter = require('./issues');
const analyticsRouter = require('./analytics');

// Mount routes
router.use('/issues', issuesRouter);
router.use('/analytics', analyticsRouter);

// API v1 info endpoint
router.get('/', (req, res) => {
    res.success({
        version: '1.0.0',
        name: 'Civic Connect API',
        description: 'RESTful API for civic issue reporting and management',
        endpoints: {
            issues: '/api/v1/issues',
            map: '/api/v1/issues/map',
            analytics: '/api/v1/analytics'
        },
        documentation: '/api/docs' // Future: Link to Swagger docs
    }, 'API v1 is running');
});

module.exports = router;
