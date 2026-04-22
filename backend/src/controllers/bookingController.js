const Booking = require('../models/bookingModel');
const { addLog } = require('../../databases/logs');

exports.createBooking = async (req, res) => {
  try {
    const { pointId, date, startTime, endTime } = req.body;
    const userId = req.userId;

    if (!pointId || !date || !startTime || !endTime) {
      return res.status(400).json({ message: 'ข้อมูลไม่ครบถ้วน' });
    }

    

    // Convert to datetime
    const startDateTime = `${date} ${startTime}:00`;
    const endDateTime = `${date} ${endTime}:00`;

    if (new Date(startDateTime) >= new Date(endDateTime)) {
      return res.status(400).json({ message: 'เวลาสิ้นสุดต้องมากกว่าเวลาเริ่มต้น' });
    }

    const now = new Date();
    const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

    if (new Date(startDateTime) < oneHourFromNow) {
      return res.status(400).json({ message: 'ต้องจองล่วงหน้าอย่างน้อย 1 ชั่วโมง และไม่สามารถจองเวลาย้อนหลังได้' });
    }

    // Check overlap
    const isOverlap = await Booking.checkOverlap(pointId, startDateTime, endDateTime);
    if (isOverlap) {
      return res.status(400).json({ message: 'จุดชาร์จนี้มีการจองในช่วงเวลาดังกล่าวแล้ว กรุณาเลือกเวลาอื่น' });
    }

    const bookId = await Booking.createBooking({
      userId,
      pointId,
      startTime: startDateTime,
      endTime: endDateTime
    });

    addLog(`BOOKING: User ${userId} booked point ${pointId} from ${startDateTime} to ${endDateTime}`);
    res.status(201).json({ message: 'จองคิวสำเร็จ', bookId });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const userId = req.userId;
    const bookings = await Booking.getBookingsByUser(userId);
    res.status(200).json({ bookings });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const bookId = req.params.id;
    const userId = req.userId;

    const booking = await Booking.getBookingById(bookId);
    if (!booking) {
      return res.status(404).json({ message: 'ไม่พบข้อมูลการจอง' });
    }

    // Only allow cancelling pending or confirmed bookings
    if (booking.status === 'CANCELLED') {
      return res.status(400).json({ message: 'การจองนี้ถูกยกเลิกไปแล้ว' });
    }

    const success = await Booking.updateStatus(bookId, 'CANCELLED', userId);
    if (success) {
      addLog(`BOOKING_CANCEL: User ${userId} cancelled booking ${bookId}`);
      res.status(200).json({ message: 'ยกเลิกการจองสำเร็จ' });
    } else {
      res.status(403).json({ message: 'ไม่มีสิทธิ์ยกเลิกการจองนี้' });
    }
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์' });
  }
};
