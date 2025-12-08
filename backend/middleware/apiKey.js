/**
 * API Key Authentication Middleware
 * Validates API keys for external integrations
 */

// TODO: Create ApiKey model for database-backed API keys
// const ApiKey = require('../models/ApiKey');

/**
 * Validate API Key from header
 */
const validateApiKey = async (req, res, next) => {
    try {
        const apiKey = req.header('X-API-Key');

        if (!apiKey) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'API_KEY_MISSING',
                    message: 'API key is required. Please include X-API-Key header.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // For now, we'll implement a simple check
        // Later we'll add database lookup for API keys
        const validKeys = process.env.API_KEYS ? process.env.API_KEYS.split(',') : [];

        if (!validKeys.includes(apiKey)) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_API_KEY',
                    message: 'Invalid API key provided.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Attach API key info to request
        req.apiKey = {
            key: apiKey,
            createdAt: new Date()
        };

        next();
    } catch (error) {
        console.error('[API Key] Validation error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Error validating API key'
            },
            timestamp: new Date().toISOString()
        });
    }
};

/**
 * Optional API Key - doesn't block if missing
 */
const optionalApiKey = async (req, res, next) => {
    const apiKey = req.header('X-API-Key');

    if (apiKey) {
        return validateApiKey(req, res, next);
    }

    next();
};

module.exports = {
    validateApiKey,
    optionalApiKey
};
