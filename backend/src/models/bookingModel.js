const db = require('../../config/db');

class Booking {
  static async createBooking(bookingData) {
    const { userId, pointId, startTime, endTime } = bookingData;
    const [result] = await db.execute(
      `INSERT INTO booking (userId, pointId, status, startTime, endTime)
       VALUES (?, ?, 'CONFIRMED', ?, ?)`,
      [userId, pointId, startTime, endTime]
    );
    return result.insertId;
  }

  static async getBookingsByUser(userId) {
    const query = `
      SELECT b.*, p.connectorType, p.powerRating, p.price, s.stationName, s.stationAddress
      FROM booking b
      JOIN points p ON b.pointId = p.pointId
      JOIN stations s ON p.stationId = s.stationId
      WHERE b.userId = ?
      ORDER BY b.startTime DESC
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows;
  }

  static async getAllBookings() {
    const query = `
      SELECT b.*, p.connectorType, p.powerRating, p.price, s.stationName, s.stationAddress
      FROM booking b
      JOIN points p ON b.pointId = p.pointId
      JOIN stations s ON p.stationId = s.stationId
      ORDER BY b.startTime DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
  }

  static async checkOverlap(pointId, startTime, endTime) {
    // Check if the requested interval [startTime, endTime] overlaps with any non-cancelled booking.
    // Interval overlap condition: ExistingStart < NewEnd AND ExistingEnd > NewStart
    const query = `
      SELECT bookId FROM booking 
      WHERE pointId = ?
        AND status != 'CANCELLED'
        AND startTime < STR_TO_DATE(?, '%Y-%m-%d %H:%i:%s')
        AND endTime > STR_TO_DATE(?, '%Y-%m-%d %H:%i:%s')
    `;
    const [rows] = await db.execute(query, [pointId, endTime, startTime]);
    return rows.length > 0;
  }

  static async updateStatus(bookId, status, userId) {
    // Also ensuring only the owner can update their booking status (or an admin, but let's scope it to userId for safety)
    const [result] = await db.execute(
      'UPDATE booking SET status = ? WHERE bookId = ? AND userId = ?',
      [status, bookId, userId]
    );
    return result.affectedRows > 0;
  }

  static async getBookingById(bookId) {
    const [rows] = await db.execute('SELECT * FROM booking WHERE bookId = ?', [bookId]);
    return rows[0];
  }
}

module.exports = Booking;
