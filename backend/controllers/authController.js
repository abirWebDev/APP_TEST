/**
 * =========================================
 * Authentication Controller
 * File: controllers/authController.js
 * Purpose: Handle user registration and login
 * =========================================
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { body, validationResult } = require('express-validator');

/**
 * Register a new user (admin, donor, or requester)
 * POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    // Validate request body
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, phone, password, role, division, district, blood_group, nid_number, weight, age } = req.body;

    const connection = await pool.getConnection();

    try {
      // Check if user already exists
      const [existingUser] = await connection.query(
        'SELECT id FROM users WHERE email = ?',
        [email]
      );

      if (existingUser.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered.',
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash(password, salt);

      // Insert user
      const [userResult] = await connection.query(
        `INSERT INTO users (name, email, password_hash, phone, role, division, district, blood_group) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [name, email, password_hash, phone, role, division, district, blood_group]
      );

      const userId = userResult.insertId;

      // If donor, insert donor details
      if (role === 'donor') {
        await connection.query(
          `INSERT INTO donors (user_id, blood_group, weight, age, nid_number, division, district) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [userId, blood_group, weight, age, nid_number, division, district]
        );
      }

      // Create JWT token
      const token = jwt.sign(
        { id: userId, email, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token,
        user: { id: userId, name, email, role },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed',
      error: error.message,
    });
  }
};

/**
 * Login user and return JWT token
 * POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const connection = await pool.getConnection();

    try {
      // Find user by email
      const [users] = await connection.query(
        'SELECT id, name, email, password_hash, role FROM users WHERE email = ? AND is_active = TRUE',
        [email]
      );

      if (users.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }

      const user = users[0];

      // Compare passwords
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.',
        });
      }

      // Create JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
};

/**
 * Get current logged-in user profile
 * GET /api/auth/profile (Protected)
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const connection = await pool.getConnection();

    try {
      const [users] = await connection.query(
        'SELECT id, name, email, phone, role, division, district, blood_group FROM users WHERE id = ?',
        [userId]
      );

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found.',
        });
      }

      res.json({
        success: true,
        user: users[0],
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  getProfile,
};
