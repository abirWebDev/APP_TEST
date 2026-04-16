/**
 * =========================================
 * Stock Controller
 * File: controllers/stockController.js
 * Purpose: Handle blood stock management
 * =========================================
 */

const { pool } = require('../config/db');

/**
 * Get all blood stock
 * GET /api/stock
 */
const getAllStock = async (req, res) => {
  try {
    const connection = await pool.getConnection();

    try {
      const [stock] = await connection.query(
        `SELECT blood_group, units_available, 
                CASE 
                  WHEN units_available > 10 THEN 'HIGH'
                  WHEN units_available BETWEEN 5 AND 10 THEN 'MEDIUM'
                  WHEN units_available > 0 THEN 'LOW'
                  ELSE 'CRITICAL'
                END as stock_status,
                updated_at
         FROM blood_stock
         ORDER BY blood_group`
      );

      res.json({
        success: true,
        data: stock,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Stock Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blood stock',
      error: error.message,
    });
  }
};

/**
 * Get stock for specific blood group
 * GET /api/stock/:blood_group
 */
const getStockByBloodGroup = async (req, res) => {
  try {
    const { blood_group } = req.params;
    const connection = await pool.getConnection();

    try {
      const [stock] = await connection.query(
        `SELECT blood_group, units_available, updated_at
         FROM blood_stock
         WHERE blood_group = ?`,
        [blood_group]
      );

      if (stock.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Blood group not found in stock.',
        });
      }

      res.json({
        success: true,
        data: stock[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Stock by Blood Group Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch blood stock',
      error: error.message,
    });
  }
};

/**
 * Update blood stock (admin only)
 * PUT /api/stock/update (Admin Protected)
 */
const updateStock = async (req, res) => {
  try {
    const { blood_group, units_available, expiry_date, source } = req.body;

    if (!blood_group || units_available === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Blood group and units_available are required.',
      });
    }

    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        `UPDATE blood_stock 
         SET units_available = ?, expiry_date = ?, source = ?
         WHERE blood_group = ?`,
        [units_available, expiry_date || null, source || 'donation', blood_group]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Blood group not found.',
        });
      }

      res.json({
        success: true,
        message: 'Blood stock updated successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update Stock Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update blood stock',
      error: error.message,
    });
  }
};

module.exports = {
  getAllStock,
  getStockByBloodGroup,
  updateStock,
};
