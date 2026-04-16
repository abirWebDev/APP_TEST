/**
 * =========================================
 * Blood Stock Routes
 * File: routes/blood_stock.js
 * Purpose: Define blood stock endpoints
 * =========================================
 */

const express = require('express');
const { body } = require('express-validator');
const stockController = require('../controllers/stockController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/stock
 * Get all blood stock
 */
router.get('/', stockController.getAllStock);

/**
 * GET /api/stock/:blood_group
 * Get stock for specific blood group
 */
router.get('/:blood_group', stockController.getStockByBloodGroup);

/**
 * PUT /api/stock/update
 * Update blood stock (Admin Protected)
 */
router.put(
  '/update',
  authMiddleware,
  adminMiddleware,
  [
    body('blood_group').notEmpty().withMessage('Blood group is required'),
    body('units_available').isInt({ min: 0 }).withMessage('Units available must be a positive number'),
  ],
  stockController.updateStock
);

module.exports = router;
