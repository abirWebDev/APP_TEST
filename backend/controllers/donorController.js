/**
 * =========================================
 * Donor Controller
 * File: controllers/donorController.js
 * Purpose: Handle donor-related operations
 * =========================================
 */

const { pool } = require('../config/db');

/**
 * Get all available donors with optional filters
 * GET /api/donors?blood_group=A+&division=Dhaka&district=Dhaka
 */
const getAllDonors = async (req, res) => {
  try {
    const { blood_group, division, district } = req.query;
    let query = `
      SELECT d.id, u.name, d.blood_group, u.phone, u.division, u.district, 
             d.last_donation_date, d.total_donations, d.is_available,
             DATEDIFF(CURDATE(), d.last_donation_date) as days_since_donation
      FROM donors d
      JOIN users u ON d.user_id = u.id
      WHERE d.is_available = TRUE AND u.is_active = TRUE
    `;
    const params = [];

    if (blood_group) {
      query += ' AND d.blood_group = ?';
      params.push(blood_group);
    }

    if (division) {
      query += ' AND u.division = ?';
      params.push(division);
    }

    if (district) {
      query += ' AND u.district = ?';
      params.push(district);
    }

    query += ' ORDER BY d.last_donation_date DESC LIMIT 100';

    const connection = await pool.getConnection();
    try {
      const [donors] = await connection.query(query, params);
      res.json({
        success: true,
        count: donors.length,
        data: donors,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Donors Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donors',
      error: error.message,
    });
  }
};

/**
 * Get single donor by ID
 * GET /api/donors/:id
 */
const getDonorById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [donors] = await connection.query(
        `SELECT d.*, u.name, u.email, u.phone 
         FROM donors d
         JOIN users u ON d.user_id = u.id
         WHERE d.id = ?`,
        [id]
      );

      if (donors.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Donor not found.',
        });
      }

      res.json({
        success: true,
        data: donors[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch donor',
      error: error.message,
    });
  }
};

/**
 * Register as a donor (user_id is from auth)
 * POST /api/donors (Protected)
 */
const registerAsDonor = async (req, res) => {
  try {
    const userId = req.user.id;
    const { blood_group, weight, age, medical_conditions, nid_number, division, district, thana } = req.body;

    const connection = await pool.getConnection();

    try {
      // Check if already a donor
      const [existing] = await connection.query(
        'SELECT id FROM donors WHERE user_id = ?',
        [userId]
      );

      if (existing.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'User is already registered as a donor.',
        });
      }

      // Insert donor record
      const [result] = await connection.query(
        `INSERT INTO donors (user_id, blood_group, weight, age, medical_conditions, nid_number, division, district, thana)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, blood_group, weight, age, medical_conditions || null, nid_number, division, district, thana]
      );

      // Update user role to donor
      await connection.query(
        'UPDATE users SET role = ?, blood_group = ? WHERE id = ?',
        ['donor', blood_group, userId]
      );

      res.status(201).json({
        success: true,
        message: 'Successfully registered as donor',
        donorId: result.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Register Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register as donor',
      error: error.message,
    });
  }
};

/**
 * Update donor information
 * PUT /api/donors/:id (Protected)
 */
const updateDonor = async (req, res) => {
  try {
    const { id } = req.params;
    const { weight, age, medical_conditions, is_available } = req.body;

    const connection = await pool.getConnection();

    try {
      // Build dynamic update query
      const updates = [];
      const params = [];

      if (weight !== undefined) {
        updates.push('weight = ?');
        params.push(weight);
      }

      if (age !== undefined) {
        updates.push('age = ?');
        params.push(age);
      }

      if (medical_conditions !== undefined) {
        updates.push('medical_conditions = ?');
        params.push(medical_conditions);
      }

      if (is_available !== undefined) {
        updates.push('is_available = ?');
        params.push(is_available);
      }

      if (updates.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No fields to update.',
        });
      }

      params.push(id);
      const query = `UPDATE donors SET ${updates.join(', ')} WHERE id = ?`;

      const [result] = await connection.query(query, params);

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Donor not found.',
        });
      }

      res.json({
        success: true,
        message: 'Donor updated successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update Donor Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update donor',
      error: error.message,
    });
  }
};

module.exports = {
  getAllDonors,
  getDonorById,
  registerAsDonor,
  updateDonor,
};
