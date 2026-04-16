/**
 * =========================================
 * Authentication Routes
 * File: routes/auth.js
 * Purpose: Define authentication endpoints
 * =========================================
 */

const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').notEmpty().withMessage('Phone is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['admin', 'donor', 'requester']).withMessage('Invalid role'),
    body('division').notEmpty().withMessage('Division is required'),
    body('district').notEmpty().withMessage('District is required'),
    body('blood_group').notEmpty().withMessage('Blood group is required'),
  ],
  authController.register
);

/**
 * POST /api/auth/login
 * Login user and return JWT token
 */
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  authController.login
);

/**
 * GET /api/auth/profile
 * Get current logged-in user profile (Protected)
 */
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;
