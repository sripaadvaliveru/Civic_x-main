/**
 * Response Formatter Middleware
 * Standardizes all API responses
 */

/**
 * Add response helper methods to res object
 */
const responseFormatter = (req, res, next) => {
    /**
     * Success response
     * @param {*} data - Response data
     * @param {string} message - Success message
     * @param {number} statusCode - HTTP status code (default: 200)
     */
    res.success = (data, message = 'Success', statusCode = 200) => {
        return res.status(statusCode).json({
            success: true,
            data,
            message,
            timestamp: new Date().toISOString()
        });
    };

    /**
     * Success response with pagination
     * @param {Array} data - Array of items
     * @param {Object} pagination - Pagination info
     * @param {string} message - Success message
     */
    res.successWithPagination = (data, pagination, message = 'Success') => {
        return res.status(200).json({
            success: true,
            data,
            pagination: {
                page: pagination.page || 1,
                limit: pagination.limit || 20,
                total: pagination.total || 0,
                pages: Math.ceil((pagination.total || 0) / (pagination.limit || 20))
            },
            message,
            timestamp: new Date().toISOString()
        });
    };

    /**
     * Error response
     * @param {string} code - Error code
     * @param {string} message - Error message
     * @param {number} statusCode - HTTP status code (default: 400)
     * @param {Object} details - Additional error details
     */
    res.error = (code, message, statusCode = 400, details = null) => {
        const errorResponse = {
            success: false,
            error: {
                code,
                message
            },
            timestamp: new Date().toISOString()
        };

        if (details) {
            errorResponse.error.details = details;
        }

        return res.status(statusCode).json(errorResponse);
    };

    /**
     * Validation error response
     * @param {Array} errors - Array of validation errors
     */
    res.validationError = (errors) => {
        return res.status(422).json({
            success: false,
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Input validation failed',
                fields: errors
            },
            timestamp: new Date().toISOString()
        });
    };

    /**
     * Not found response
     * @param {string} resource - Name of resource not found
     */
    res.notFound = (resource = 'Resource') => {
        return res.status(404).json({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: `${resource} not found`
            },
            timestamp: new Date().toISOString()
        });
    };

    /**
     * Unauthorized response
     */
    res.unauthorized = (message = 'Unauthorized access') => {
        return res.status(401).json({
            success: false,
            error: {
                code: 'UNAUTHORIZED',
                message
            },
            timestamp: new Date().toISOString()
        });
    };

    /**
     * Forbidden response
     */
    res.forbidden = (message = 'Access forbidden') => {
        return res.status(403).json({
            success: false,
            error: {
                code: 'FORBIDDEN',
                message
            },
            timestamp: new Date().toISOString()
        });
    };

    next();
};

module.exports = responseFormatter;
