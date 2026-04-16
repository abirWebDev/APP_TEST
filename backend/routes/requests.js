/**
 * =========================================
 * Blood Request Routes
 * File: routes/requests.js
 * Purpose: Define blood request endpoints
 * =========================================
 */

const express = require('express');
const { body } = require('express-validator');
const requestController = require('../controllers/requestController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/requests
 * Get all blood requests with optional filters
 * ?status=pending&urgency=critical
 */
router.get('/', requestController.getAllRequests);

/**
 * GET /api/requests/my
 * Get user's own requests (Protected)
 */
router.get('/my', authMiddleware, requestController.getMyRequests);

/**
 * GET /api/requests/:id
 * Get single blood request
 */
router.get('/:id', requestController.getRequestById);

/**
 * POST /api/requests
 * Create a new blood request (Protected)
 */
router.post(
  '/',
  authMiddleware,
  [
    body('patient_name').notEmpty().withMessage('Patient name is required'),
    body('blood_group').notEmpty().withMessage('Blood group is required'),
    body('units_needed').isInt({ min: 1 }).withMessage('Units needed must be at least 1'),
    body('hospital_name').notEmpty().withMessage('Hospital name is required'),
    body('hospital_division').notEmpty().withMessage('Hospital division is required'),
    body('urgency').isIn(['normal', 'urgent', 'critical']).withMessage('Invalid urgency level'),
  ],
  requestController.createRequest
);

/**
 * PUT /api/requests/:id/status
 * Update request status (Admin Protected)
 */
router.put(
  '/:id/status',
  authMiddleware,
  adminMiddleware,
  [
    body('status').isIn(['pending', 'fulfilled', 'cancelled']).withMessage('Invalid status'),
  ],
  requestController.updateRequestStatus
);

module.exports = router;
