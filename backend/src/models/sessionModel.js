const db = require("../../config/db");

class Session {
  static async getAllSessions() {
    const query = `
      SELECT cs.*, b.pointId, p.connectorType, p.powerRating, s.stationName
      FROM session cs
      LEFT JOIN booking b ON cs.bookId = b.bookId
      LEFT JOIN points p ON b.pointId = p.pointId
      LEFT JOIN stations s ON p.stationId = s.stationId
      ORDER BY cs.startTimeActual DESC
    `;
    const [rows] = await db.execute(query);
    return rows;
  }

  static async getSessionsByUser(userId) {
    const query = `
      SELECT cs.*, b.pointId, p.connectorType, p.powerRating, s.stationName
      FROM session cs
      LEFT JOIN booking b ON cs.bookId = b.bookId
      LEFT JOIN points p ON b.pointId = p.pointId
      LEFT JOIN stations s ON p.stationId = s.stationId
      WHERE cs.userId = ?
      ORDER BY cs.startTimeActual DESC
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows;
  }

  static async getSessionById(sessionId) {
    const [rows] = await db.execute(
      "SELECT * FROM session WHERE sessionId = ?",
      [sessionId],
    );
    return rows[0];
  }

  static async createSession(sessionData) {
    const {
      bookId,
      userId,
      vehicleId,
      startTimeActual,
      endTimeActual,
      energyConsumed,
      totalCost,
      status,
    } = sessionData;
    const [result] = await db.execute(
      "INSERT INTO session ( bookId, userId, vehicleId, startTimeActual, endTimeActual, energyConsumed, totalCost, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      [
        bookId ?? null,
        userId ?? null,
        vehicleId ?? null,
        startTimeActual ?? null,
        endTimeActual ?? null,
        energyConsumed ?? null,
        totalCost ?? 0,
        status ?? null,
      ],
    );
    return result.insertId;
  }

  static async updateSession(sessionId, updateData) {
    const { endTimeActual, energyConsumed, totalCost, status } = updateData;
    let query = "UPDATE session SET ";
    const values = [];
    const updates = [];

    if (endTimeActual !== undefined) {
      updates.push("endTimeActual = ?");
      values.push(endTimeActual);
    }
    if (energyConsumed !== undefined) {
      updates.push("energyConsumed = ?");
      values.push(energyConsumed);
    }
    if (totalCost !== undefined) {
      updates.push("totalCost = ?");
      values.push(totalCost);
    }
    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }

    if (updates.length === 0) return true;

    query += updates.join(", ") + " WHERE sessionId = ?";
    values.push(sessionId);

    await db.execute(query, values);
    return true;
  }

  static async deleteSession(sessionId) {
    const [result] = await db.execute(
      "DELETE FROM session WHERE sessionId = ?",
      [sessionId],
    );
    return result.affectedRows > 0;
  }
}

module.exports = Session;
