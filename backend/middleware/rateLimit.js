/**
 * Rate Limiting Middleware
 * Prevents API abuse by limiting requests per time window
 */

const rateLimit = require('express-rate-limit');

/**
 * Standard API rate limiter
 * 100 requests per 15 minutes per IP
 */
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Max 100 requests per window
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Too many requests. Please try again later.',
            retryAfter: '15 minutes'
        },
        timestamp: new Date().toISOString()
    },
    standardHeaders: true, // Return rate limit info in headers
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            success: false,
            error: {
                code: 'RATE_LIMIT_EXCEEDED',
                message: 'Too many requests from this IP. Please try again later.',
                retryAfter: '15 minutes'
            },
            timestamp: new Date().toISOString()
        });
    }
});

/**
 * Strict rate limiter for auth endpoints
 * 5 requests per 15 minutes
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        error: {
            code: 'AUTH_RATE_LIMIT_EXCEEDED',
            message: 'Too many authentication attempts. Please try again later.',
            retryAfter: '15 minutes'
        },
        timestamp: new Date().toISOString()
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true // Don't count successful requests
});

/**
 * Generous limiter for read operations
 * 300 requests per 15 minutes
 */
const readLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    message: {
        success: false,
        error: {
            code: 'READ_RATE_LIMIT_EXCEEDED',
            message: 'Too many read requests. Please slow down.',
            retryAfter: '15 minutes'
        },
        timestamp: new Date().toISOString()
    }
});

/**
 * Strict limiter for write operations
 * 20 requests per 15 minutes
 */
const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: {
        success: false,
        error: {
            code: 'WRITE_RATE_LIMIT_EXCEEDED',
            message: 'Too many write requests. Please slow down.',
            retryAfter: '15 minutes'
        },
        timestamp: new Date().toISOString()
    }
});

module.exports = {
    apiLimiter,
    authLimiter,
    readLimiter,
    writeLimiter
};
