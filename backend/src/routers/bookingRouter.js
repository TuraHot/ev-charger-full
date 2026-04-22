const express = require('express');
const { body, validationResult } = require('express-validator');
const bookingController = require('../controllers/bookingController');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.post('/', verifyToken, [
  body('pointId').isInt().withMessage('Invalid pointId'),
  body('date').notEmpty().withMessage('Date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('endTime').notEmpty().withMessage('End time is required'),
], (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
}, bookingController.createBooking);

router.get('/my-bookings', verifyToken, bookingController.getMyBookings);

router.patch('/:id/cancel', verifyToken, bookingController.cancelBooking);

module.exports = router;
