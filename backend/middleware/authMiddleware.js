/**
 * =========================================
 * Authentication Middleware
 * File: middleware/authMiddleware.js
 * Purpose: JWT token verification and user extraction
 * =========================================
 */

const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token and attach user to request
 * Extracts token from Authorization header (Bearer <token>)
 */
const authMiddleware = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided. Please login.',
      });
    }

    // Extract token
    const token = authHeader.substring(7);

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Attach user to request object
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Token verification failed.',
      error: error.message,
    });
  }
};

/**
 * Middleware to check if user is admin
 * Must be used after authMiddleware
 */
const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
    });
  }
  next();
};

/**
 * Middleware to check if user is donor
 * Must be used after authMiddleware
 */
const donorMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'donor') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Donor role required.',
    });
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  donorMiddleware,
};
