/**
 * =========================================
 * Donor Routes
 * File: routes/donors.js
 * Purpose: Define donor endpoints
 * =========================================
 */

const express = require('express');
const { body } = require('express-validator');
const donorController = require('../controllers/donorController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/donors
 * Get all available donors with optional filters
 * ?blood_group=A+&division=Dhaka&district=Dhaka
 */
router.get('/', donorController.getAllDonors);

/**
 * GET /api/donors/:id
 * Get single donor by ID
 */
router.get('/:id', donorController.getDonorById);

/**
 * POST /api/donors
 * Register as a donor (Protected)
 */
router.post(
  '/',
  authMiddleware,
  [
    body('blood_group').notEmpty().withMessage('Blood group is required'),
    body('weight').isInt({ min: 50 }).withMessage('Weight must be at least 50 kg'),
    body('age').isInt({ min: 18 }).withMessage('Age must be at least 18'),
    body('nid_number').notEmpty().withMessage('NID number is required'),
    body('division').notEmpty().withMessage('Division is required'),
    body('district').notEmpty().withMessage('District is required'),
  ],
  donorController.registerAsDonor
);

/**
 * PUT /api/donors/:id
 * Update donor information (Protected)
 */
router.put('/:id', authMiddleware, donorController.updateDonor);

module.exports = router;
