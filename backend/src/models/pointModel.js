const db = require('../../config/db');

class Point {
  static async getPointsByStationId(stationId) {
    const [rows] = await db.execute('SELECT * FROM points WHERE stationId = ?', [stationId]);
    return rows;
  }

  static async getAllPoints() {
    const [rows] = await db.execute('SELECT * FROM points');
    return rows;
  }

  static async updatePointStatus(pointId, status) {
    await db.execute('UPDATE points SET status = ? WHERE pointId = ?', [status, pointId]);
    return status;
  }

  static async createPoint(pointData) {
    const { stationId, connectorType, powerRating, price, status } = pointData;
    const [result] = await db.execute(
      'INSERT INTO points (stationId, connectorType, powerRating, price, status) VALUES (?, ?, ?, ?, ?)',
      [stationId, connectorType, powerRating, price, status]
    );
    return result.insertId;
  }

 static async deletePoint(pointId) {
    await db.execute('DELETE FROM points WHERE pointId = ?', [pointId]);
    return true;
  } 

  static async updatePoint(pointId, updateData) {
    const { connectorType, powerRating, price, status } = updateData;
    await db.execute(
      'UPDATE points SET connectorType = ?, powerRating = ?, price = ?, status = ? WHERE pointId = ?',
      [connectorType, powerRating, price, status, pointId]
    );
    return true;
  }
}

module.exports = Point;