/**
 * =========================================
 * Hospital Routes
 * File: routes/hospital.js
 * Purpose: Define hospital endpoints
 * =========================================
 */

const express = require('express');
const { pool } = require('../config/db');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * GET /api/hospitals
 * Get all verified hospitals
 */
router.get('/', async (req, res) => {
  try {
    const { division } = req.query;
    let query = 'SELECT * FROM hospitals WHERE is_verified = TRUE';
    const params = [];

    if (division) {
      query += ' AND division = ?';
      params.push(division);
    }

    query += ' ORDER BY name';

    const connection = await pool.getConnection();
    try {
      const [hospitals] = await connection.query(query, params);
      res.json({
        success: true,
        count: hospitals.length,
        data: hospitals,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Hospitals Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hospitals',
      error: error.message,
    });
  }
});

/**
 * GET /api/hospitals/:id
 * Get single hospital
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [hospitals] = await connection.query(
        'SELECT * FROM hospitals WHERE id = ?',
        [id]
      );

      if (hospitals.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Hospital not found.',
        });
      }

      res.json({
        success: true,
        data: hospitals[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Hospital Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch hospital',
      error: error.message,
    });
  }
});

/**
 * POST /api/hospitals
 * Create hospital (Admin Protected)
 */
router.post('/', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, address, division, district, thana, phone, email } = req.body;

    if (!name || !address || !division || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields.',
      });
    }

    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        `INSERT INTO hospitals (name, address, division, district, thana, phone, email, is_verified)
         VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)`,
        [name, address, division, district, thana || null, phone, email || null]
      );

      res.status(201).json({
        success: true,
        message: 'Hospital created successfully',
        hospitalId: result.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create Hospital Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create hospital',
      error: error.message,
    });
  }
});

module.exports = router;
