/**
 * =========================================
 * Blood Request Controller
 * File: controllers/requestController.js
 * Purpose: Handle blood request operations
 * =========================================
 */

const { pool } = require('../config/db');
const { validationResult } = require('express-validator');

/**
 * Get all blood requests
 * GET /api/requests
 */
const getAllRequests = async (req, res) => {
  try {
    const { status, urgency } = req.query;
    let query = 'SELECT * FROM blood_requests';
    const params = [];

    if (status) {
      query += ' WHERE request_status = ?';
      params.push(status);
    }

    if (urgency) {
      query += (status ? ' AND' : ' WHERE') + ' urgency = ?';
      params.push(urgency);
    }

    query += ' ORDER BY created_at DESC LIMIT 100';

    const connection = await pool.getConnection();
    try {
      const [requests] = await connection.query(query, params);
      // Add a backwards-compatible `status` alias for `request_status` + normalize `urgency`
      const data = requests.map(r => ({
        ...r,
        status: r.request_status,
        urgency_level: r.urgency,
      }));
      res.json({
        success: true,
        count: data.length,
        data,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Requests Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch requests',
      error: error.message,
    });
  }
};

/**
 * Get single blood request
 * GET /api/requests/:id
 */
const getRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const connection = await pool.getConnection();

    try {
      const [requests] = await connection.query(
        'SELECT * FROM blood_requests WHERE id = ?',
        [id]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        data: { ...requests[0], status: requests[0].request_status, urgency_level: requests[0].urgency },
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch request',
      error: error.message,
    });
  }
};

/**
 * Create a new blood request
 * POST /api/requests (Protected)
 */
const createRequest = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const requester_id = req.user.id;
    const {
      patient_name,
      blood_group,
      units_needed,
      hospital_name,
      hospital_division,
      hospital_district,
      urgency,
      needed_by_date,
      contact_phone,
      note,
    } = req.body;

    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        `INSERT INTO blood_requests 
         (requester_id, patient_name, blood_group, units_needed, hospital_name, hospital_division, hospital_district, urgency, needed_by_date, contact_phone, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          requester_id,
          patient_name,
          blood_group,
          units_needed,
          hospital_name,
          hospital_division,
          hospital_district,
          urgency || 'normal',
          needed_by_date,
          contact_phone,
          note || null,
        ]
      );

      res.status(201).json({
        success: true,
        message: 'Blood request created successfully',
        requestId: result.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create request',
      error: error.message,
    });
  }
};

/**
 * Update request status (admin only)
 * PUT /api/requests/:id/status (Admin Protected)
 */
const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'fulfilled', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, fulfilled, or cancelled.',
      });
    }

    const connection = await pool.getConnection();

    try {
      const [result] = await connection.query(
        'UPDATE blood_requests SET request_status = ? WHERE id = ?',
        [status, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        message: 'Request status updated successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update Request Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update request status',
      error: error.message,
    });
  }
};

/**
 * Get user's own requests
 * GET /api/requests/my (Protected)
 */
const getMyRequests = async (req, res) => {
  try {
    const requester_id = req.user.id;
    const connection = await pool.getConnection();

    try {
      const [requests] = await connection.query(
        'SELECT * FROM blood_requests WHERE requester_id = ? ORDER BY created_at DESC',
        [requester_id]
      );

      const data = requests.map(r => ({
        ...r,
        status: r.request_status,
        urgency_level: r.urgency,
      }));

      res.json({
        success: true,
        count: data.length,
        data,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get My Requests Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your requests',
      error: error.message,
    });
  }
};

/**
 * Delete a blood request
 * DELETE /api/requests/:id (Protected - admins can delete any, users can delete their own)
 */
const deleteRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const requester_id = req.user.id;
    const userRole = req.user.role;
    const connection = await pool.getConnection();

    try {
      // First check if the request exists
      const [requests] = await connection.query(
        'SELECT requester_id FROM blood_requests WHERE id = ?',
        [id]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      // Check permissions: admins can delete any, users can delete only their own
      if (userRole !== 'admin' && requests[0].requester_id !== requester_id) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to delete this request.',
        });
      }

      const [result] = await connection.query(
        'DELETE FROM blood_requests WHERE id = ?',
        [id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        message: 'Request deleted successfully',
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Delete Request Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete request',
      error: error.message,
    });
  }
};

/**
 * Update own request status (user can only update their own)
 * PUT /api/requests/:id/my-status (Protected)
 */
const updateMyRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const requester_id = req.user.id;

    if (!['pending', 'fulfilled', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, fulfilled, or cancelled.',
      });
    }

    const connection = await pool.getConnection();

    try {
      // First check if the request belongs to the user
      const [requests] = await connection.query(
        'SELECT id, requester_id FROM blood_requests WHERE id = ?',
        [id]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      if (requests[0].requester_id !== requester_id) {
        return res.status(403).json({
          success: false,
          message: 'You can only update your own requests.',
        });
      }

      const [result] = await connection.query(
        'UPDATE blood_requests SET request_status = ? WHERE id = ?',
        [status, id]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found.',
        });
      }

      res.json({
        success: true,
        message: `Request status updated to ${status}`,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update My Request Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update request status',
      error: error.message,
    });
  }
};

/**
 * Accept a donor's blood offer and record donation
 * POST /api/requests/:id/accept-offer (Protected)
 */
const acceptDonorOffer = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { id } = req.params;
    const requester_id = req.user.id;
    const { donor_id, units } = req.body;

    const connection = await pool.getConnection();

    try {
      // Verify the request exists and belongs to the requester
      const [requests] = await connection.query(
        'SELECT id, blood_group, hospital_division, hospital_district FROM blood_requests WHERE id = ? AND requester_id = ?',
        [id, requester_id]
      );

      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Request not found or you do not have permission.',
        });
      }

      const request = requests[0];

      // Verify donor exists
      const [donors] = await connection.query(
        'SELECT id, name, blood_group, total_donations FROM users WHERE id = ?',
        [donor_id]
      );

      if (donors.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Donor not found.',
        });
      }

      const donor = donors[0];

      // Create donation record
      const [donationResult] = await connection.query(
        `INSERT INTO donations (user_id, blood_group, units_donated, donation_date, blood_bank_name, location_division, location_district, request_id)
         VALUES (?, ?, ?, CURDATE(), ?, ?, ?, ?)`,
        [donor_id, request.blood_group, units, 'Red Life System', request.hospital_division, request.hospital_district, id]
      );

      // Increment donor's total_donations
      await connection.query(
        'UPDATE users SET total_donations = total_donations + ? WHERE id = ?',
        [units, donor_id]
      );

      // Update donor's last_donation_date
      await connection.query(
        'UPDATE users SET last_donation_date = CURDATE() WHERE id = ?',
        [donor_id]
      );

      // Update donor offer status to accepted
      await connection.query(
        'UPDATE donor_offers SET status = ?, accepted_at = NOW() WHERE request_id = ? AND donor_id = ?',
        ['accepted', id, donor_id]
      );

      res.json({
        success: true,
        message: `Donor offer accepted! ${units} unit(s) recorded and donor points updated.`,
        donation_id: donationResult.insertId,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Accept Donor Offer Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept donor offer',
      error: error.message,
    });
  }
};

/**
 * Get all pending offers for a blood request
 * GET /api/requests/:id/offers (Public)
 */
const getOffers = async (req, res) => {
  try {
    const { id } = req.params;

    const connection = await pool.getConnection();

    try {
      const [offers] = await connection.query(
        `SELECT 
          o.id,
          o.donor_id,
          o.blood_group,
          o.status,
          o.created_at,
          u.name as donor_name,
          u.phone as donor_phone,
          u.email as donor_email,
          u.total_donations
        FROM donor_offers o
        JOIN users u ON o.donor_id = u.id
        WHERE o.request_id = ?
        ORDER BY o.status, o.created_at DESC`,
        [id]
      );

      res.json({
        success: true,
        count: offers.length,
        data: offers,
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Get Offers Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get offers',
      error: error.message,
    });
  }
};

module.exports = {
  getAllRequests,
  getRequestById,
  createRequest,
  updateRequestStatus,
  updateMyRequestStatus,
  getMyRequests,
  deleteRequest,
  acceptDonorOffer,
  getOffers,
};
