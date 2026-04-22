const express = require('express');
const { body, validationResult } = require('express-validator');
const Station = require('../models/stationModel');
const Point = require('../models/pointModel');
const Booking = require('../models/bookingModel');
const { demoAuth } = require('../middleware/auth');
const { addLog } = require('../../databases/logs');
const db = require('../../config/db');

const router = express.Router();

router.get('/dashboard', demoAuth, async (req, res) => {
  try {
    // 1. Revenue (Sum of SUCCESS transactions)
    const [revenueRows] = await db.query('SELECT SUM(amount) as total FROM transactions WHERE status = "SUCCESS"');
    const totalRevenue = revenueRows[0].total || 0;

    // 2. Busy points (Count of points with status 'Occupied' or 'Charging')
    const [busyRows] = await db.query('SELECT COUNT(*) as active FROM points WHERE status = "Occupied" OR status = "กำลังใช้งาน"');
    const activePoints = busyRows[0].active || 0;

    // 3. Total Energy (Sum of energyConsumed from session)
    const [energyRows] = await db.query('SELECT SUM(energyConsumed) as totalEnergy FROM session');
    const totalEnergy = energyRows[0].totalEnergy || 0;

    // 4. All Users (Count of users with role 'user')
    const [userRows] = await db.query('SELECT COUNT(*) as totalUsers FROM users WHERE role = "user"');
    const totalUsers = userRows[0].totalUsers || 0;

    // 5. Recent Transactions (Join with users to get name)
    const [recentTx] = await db.query(`
      SELECT t.*, st.stationName
      FROM transactions t 
      JOIN session s ON t.sessionId = s.sessionId
      JOIN booking b ON s.bookId = b.bookId
      JOIN points p ON b.pointId = p.pointId
      JOIN stations st ON p.stationId = st.stationId
      ORDER BY t.transactionDate DESC, t.transactionId DESC 
      LIMIT 4
    `);

    // 6. Station Status (Point statuses)
    const [pointStatusRows] = await db.query('SELECT status, COUNT(*) as count FROM points GROUP BY status');

    res.json({
      totalRevenue,
      activePoints,
      totalEnergy: parseFloat(totalEnergy.toFixed(2)),
      totalUsers,
      recentTransactions: recentTx,
      pointStatuses: pointStatusRows
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /admin/stations - เพิ่มสถานีชาร์จใหม่ (Admin Only)
router.post('/stations', demoAuth, [
  body('stationName').notEmpty().withMessage('Station name is required'),
  body('stationAddress').notEmpty().withMessage('Station address is required'),
  body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Invalid latitude'),
  body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Invalid longitude'),
  body('openTime').notEmpty().withMessage('Open time is required'),
  body('closeTime').notEmpty().withMessage('Close time is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const stationId = await Station.createStation(req.body);
    addLog(`ADMIN: Created station \${stationId}`);
    res.status(201).json({ message: 'Station created successfully', stationId });
  } catch (error) {
    console.error('Error creating station:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /admin/stations/{id} - แก้ไขข้อมูลสถานีที่เคยสร้าง (Admin Only)
router.put('/stations/:id', demoAuth, [
  body('stationName').optional().notEmpty().withMessage('Station name cannot be empty'),
  body('openTime').optional().notEmpty().withMessage('Open time cannot be empty'),
  body('closeTime').optional().notEmpty().withMessage('Close time cannot be empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const stationId = req.params.id;
    await Station.updateStation(stationId, req.body);
    addLog(`ADMIN: Updated station \${stationId}`);
    res.json({ message: 'Station updated successfully' });
  } catch (error) {
    console.error('Error updating station:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /admin/points/status - อัปเดตสถานะหัวชาร์จ (Admin Only)
router.patch('/points/status', demoAuth, [
  body('pointId').isInt({ min: 1 }).withMessage('Valid point ID is required'),
  body('status').isIn(['Available', 'Occupied', 'Offline', 'Maintenance']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { pointId, status } = req.body;
    const updatedStatus = await Point.updatePointStatus(pointId, status);
    addLog(`ADMIN: Updated point \${pointId} status to \${status}`);
    res.json({ message: 'Point status updated successfully', updatedStatus });
  } catch (error) {
    console.error('Error updating point status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Additional admin routes for point management
router.post('/points', demoAuth, [
  body('stationId').isInt({ min: 1 }).withMessage('Valid station ID is required'),
  body('connectorType').notEmpty().withMessage('Connector type is required'),
  body('powerRating').notEmpty().withMessage('Power rating is required'),
  body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
  body('status').isIn(['Available', 'Occupied', 'Offline', 'Maintenance']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const pointId = await Point.createPoint(req.body);
    addLog(`ADMIN: Created point \${pointId}`);
    res.status(201).json({ message: 'Point created successfully', pointId });
  } catch (error) {
    console.error('Error creating point:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/points/:id', demoAuth, async (req, res) => {
  try {
    const pointId = req.params.id;
    await Point.updatePoint(pointId, req.body);
    addLog(`ADMIN: Updated point ${pointId}`);
    res.json({ message: 'Point updated successfully' });
  } catch (error) {
    console.error('Error updating point:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/points/:id', demoAuth, async (req, res) => {
  try {
    const pointId = req.params.id;
    await Point.deletePoint(pointId);
    addLog(`ADMIN: Deleted point ${pointId}`);
    res.json({ message: 'Point deleted successfully' });
  } catch (error) {
    console.error('Error deleting point:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /admin/stations/:id - ลบสถานีทั้งหมด
router.delete('/stations/:id', demoAuth, async (req, res) => {
  try {
    const stationId = req.params.id;
    await Station.deleteStation(stationId);
    addLog(`ADMIN: Deleted station ${stationId}`);
    res.json({ message: 'Station deleted successfully' });
  } catch (error) {
    console.error('Error deleting station:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /admin/users - ดึงผู้ใช้ระบบทั้งหมด
router.get('/users', demoAuth, async (req, res) => {
  try {
    const [users] = await db.query('SELECT userId, firstName AS firstname, lastName AS lastname, userEmail, userPhoneNO FROM users where role = "user"');
    const [vehicles] = await db.query('SELECT userId, vehicleId FROM vehicles');

    users.forEach(u => {
      u.vehicles = vehicles.filter(v => v.userId === u.userId);
    });

    // For admin frontend to display user data
    res.json({ users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /admin/users/:id/vehicles - ดึงรถของผู้ใช้
router.get('/users/:id/vehicles', demoAuth, async (req, res) => {
  try {
    const [vehicles] = await db.query(
      'SELECT vehicleId, model, licensePlate, province, chargerType FROM vehicles WHERE userId = ?',
      [req.params.id]
    );
    res.json({ vehicles });
  } catch (error) {
    console.error('Error fetching user vehicles:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /admin/users/:id - อัปเดตข้อมูลผู้ใช้
router.put('/users/:id', demoAuth, async (req, res) => {
  try {
    const { userName, userEmail, userPhoneNO, firstname, lastname } = req.body;
    await db.query(
      'UPDATE users SET firstName = ?, lastName = ?, userEmail = ?, userPhoneNO = ? WHERE userId = ?',
      [firstname || userName, lastname, userEmail, userPhoneNO, req.params.id]
    );
    addLog(`ADMIN: Updated user ${req.params.id}`);
    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /admin/users/:id - ลบผู้ใช้
router.delete('/users/:id', demoAuth, async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE userId = ?', [req.params.id]);
    addLog(`ADMIN: Deleted user ${req.params.id}`);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /admin/bookings - ดึงการจองทั้งหมด
router.get('/bookings', demoAuth, async (req, res) => {
  try {
    const bookings = await Booking.getAllBookings();
    res.json({ bookings });
  } catch (error) {
    console.error('Error fetching admin bookings:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /admin/bookings/:id/cancel
router.patch('/bookings/:id/cancel', demoAuth, async (req, res) => {
  try {
    const bookId = req.params.id;
    await db.query('UPDATE booking SET status = "CANCELLED" WHERE bookId = ?', [bookId]);
    addLog(`ADMIN: Cancelled booking ${bookId}`);
    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling admin booking:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;