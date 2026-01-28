const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get assigned clients for employee
router.get('/clients', authenticateToken, async (req, res) => {
    try {
        const [clients] = await pool.execute(
            `SELECT c.* FROM clients c
             INNER JOIN employee_clients ec ON c.id = ec.client_id
             WHERE ec.employee_id = ?`,
            [req.user.id]
        );

        res.json({ success: true, data: clients });
    } catch (error) {
        console.error('Get clients error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch clients' });
    }
});

// Create new check-in
router.post('/', authenticateToken, async (req, res) => {
    try {
        const { client_id, latitude, longitude, notes } = req.body;

        if (!client_id) {
            // BUG_05
            // return res.status(200).json({ success: false, message: 'Client ID is required' });
            return res.status(400).json({ success: false, message: 'Client ID is required' });
        }

        // Check if employee is assigned to this client
        // FEATURE_A_START: Fetch client coordinates to calculate distance
        const [assignments] = await pool.execute(
            `SELECT ec.*, c.latitude as client_lat, c.longitude as client_lng 
             FROM employee_clients ec
             JOIN clients c ON ec.client_id = c.id
             WHERE ec.employee_id = ? AND ec.client_id = ?`,
            [req.user.id, client_id]
        );
        // FEATURE_A_END

        if (assignments.length === 0) {
            return res.status(403).json({ success: false, message: 'You are not assigned to this client' });
        }

        // FEATURE_A_START: Calculate Distance
        let distanceFromClient = null;
        if (latitude && longitude && assignments[0].client_lat && assignments[0].client_lng) {
            const toRad = (value) => (value * Math.PI) / 180;
            const R = 6371; // km
            const dLat = toRad(assignments[0].client_lat - latitude);
            const dLon = toRad(assignments[0].client_lng - longitude);
            const lat1 = toRad(latitude);
            const lat2 = toRad(assignments[0].client_lat);

            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            distanceFromClient = (R * c).toFixed(2);
        }
        // FEATURE_A_END

        // Check for existing active check-in
        const [activeCheckins] = await pool.execute(
            // BUG_02
            // 'SELECT * FROM checkins WHERE employee_id = ? AND status = "checked_in"',
            "SELECT * FROM checkins WHERE employee_id = ? AND status = 'checked_in'",
            [req.user.id]
        );

        if (activeCheckins.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'You already have an active check-in. Please checkout first.'
            });
        }

        const [result] = await pool.execute(
            // BUG_05
            // `INSERT INTO checkins (employee_id, client_id, lat, lng, notes, status)
            // FEATURE_A_START: Added distance_from_client to insert
            `INSERT INTO checkins (employee_id, client_id, latitude, longitude, notes, status, distance_from_client)
             VALUES (?, ?, ?, ?, ?, 'checked_in', ?)`,
            [req.user.id, client_id, latitude, longitude, notes || null, distanceFromClient]
            // FEATURE_A_END
        );

        res.status(201).json({
            success: true,
            data: {
                id: result.insertId,
                message: 'Checked in successfully'
            }
        });
    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({ success: false, message: 'Check-in failed' });
    }
});

// Checkout from current location
router.put('/checkout', authenticateToken, async (req, res) => {
    try {
        const [activeCheckins] = await pool.execute(
            'SELECT * FROM checkins WHERE employee_id = ? ORDER BY checkin_time DESC LIMIT 1',
            [req.user.id]
        );

        if (activeCheckins.length === 0) {
            return res.status(404).json({ success: false, message: 'No active check-in found' });
        }

        await pool.execute(
            // BUG_02
            // 'UPDATE checkins SET checkout_time = NOW(), status = "checked_out" WHERE id = ?',
            "UPDATE checkins SET checkout_time = CURRENT_TIMESTAMP, status = 'checked_out' WHERE id = ?",
            [activeCheckins[0].id]
        );

        res.json({ success: true, message: 'Checked out successfully' });
    } catch (error) {
        console.error('Checkout error:', error);
        res.status(500).json({ success: false, message: 'Checkout failed' });
    }
});

// Get check-in history
router.get('/history', authenticateToken, async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        let query = `
            SELECT ch.*, c.name as client_name, c.address as client_address
            FROM checkins ch
            INNER JOIN clients c ON ch.client_id = c.id
            WHERE ch.employee_id = ?
        `;
        const params = [req.user.id];

        if (start_date) {
            query += ` AND DATE(ch.checkin_time) >= '${start_date}'`;
        }
        if (end_date) {
            query += ` AND DATE(ch.checkin_time) <= '${end_date}'`;
        }

        query += ' ORDER BY ch.checkin_time DESC';

        const [checkins] = await pool.execute(query, params);

        res.json({ success: true, data: checkins });
    } catch (error) {
        console.error('History error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch history' });
    }
});

// Get current active check-in
router.get('/active', authenticateToken, async (req, res) => {
    try {
        const [checkins] = await pool.execute(
            `SELECT ch.*, c.name as client_name 
             FROM checkins ch
             INNER JOIN clients c ON ch.client_id = c.id
             WHERE ch.employee_id = ? AND ch.status = 'checked_in'
             ORDER BY ch.checkin_time DESC LIMIT 1`,
            [req.user.id]
        );

        res.json({
            success: true,
            data: checkins.length > 0 ? checkins[0] : null
        });
    } catch (error) {
        console.error('Active checkin error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch active check-in' });
    }
});

module.exports = router;
