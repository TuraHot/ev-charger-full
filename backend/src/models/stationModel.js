const db = require("../../config/db");

class Station {
  static async getAllStations() {
    const [rows] = await db.execute("SELECT * FROM stations");
    return rows;
  }

  static async getStationById(id) {
    const [rows] = await db.execute(
      "SELECT * FROM stations WHERE stationId = ?",
      [id],
    );
    return rows[0];
  }

  static async createStation(stationData) {
    let {
      stationName,
      stationAddress,
      latitude,
      longitude,
      openTime,
      closeTime,
    } = stationData;
    latitude = parseFloat(Number(latitude).toFixed(4));
    longitude = parseFloat(Number(longitude).toFixed(4));
    const [result] = await db.execute(
      "INSERT INTO stations (stationName, stationAddress, latitude, longitude, openTime, closeTime) VALUES (?, ?, ?, ?, ?, ?)",
      [stationName, stationAddress, latitude, longitude, openTime, closeTime],
    );
    return result.insertId;
  }

  static async updateStation(id, updateData) {
    const { stationName, openTime, closeTime, latitude, longitude } = updateData;
    let query = "UPDATE stations SET ";
    const values = [];
    const updates = [];

    if (stationName !== undefined) {
      updates.push("stationName = ?");
      values.push(stationName);
    }
    if (openTime !== undefined) {
      updates.push("openTime = ?");
      values.push(openTime);
    }
    if (closeTime !== undefined) {
      updates.push("closeTime = ?");
      values.push(closeTime);
    }
    if (latitude !== undefined) {
      updates.push("latitude = ?");
      latitude = parseFloat(Number(latitude).toFixed(4));
      values.push(latitude);
    }
    if (longitude !== undefined) {
      updates.push("longitude = ?");
      longitude = parseFloat(Number(longitude).toFixed(4));
      values.push(longitude);
    }

    query += updates.join(", ") + " WHERE stationId = ?";
    values.push(id);

    await db.execute(query, values);
    return true;
  }

  static async getPointsByStationId(stationId) {
    const [rows] = await db.execute(
      "SELECT * FROM points WHERE stationId = ?",
      [stationId],
    );
    return rows;
  }

  static async deleteStation(stationId) {
    const [result] = await db.execute(
      "DELETE FROM stations WHERE stationId = ?",
      [stationId],
    );
    return result.affectedRows > 0;
  }
}

module.exports = Station;
