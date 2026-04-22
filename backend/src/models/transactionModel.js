const db = require("../../config/db");

class Transaction {
  static async getAllTransactions() {
    const [rows] = await db.execute(
      "SELECT t.*, p.pointId FROM transactions t LEFT JOIN users u ON t.userId = u.userId LEFT JOIN session s ON t.sessionId = s.sessionId LEFT JOIN booking b ON s.bookId = b.bookId LEFT JOIN points p ON b.pointId = p.pointId ORDER BY transactionDate DESC, transactionId DESC",
    );
    return rows;
  }

  static async getTransactionsByUserId(userId) {
    const [rows] = await db.execute(
      "SELECT t.*, p.pointId FROM transactions t LEFT JOIN users u ON t.userId = u.userId LEFT JOIN session s ON t.sessionId = s.sessionId LEFT JOIN booking b ON s.bookId = b.bookId LEFT JOIN points p ON b.pointId = p.pointId WHERE t.userId = ? ORDER BY transactionDate DESC, transactionId DESC",
      [userId],
    );
    return rows;
  }

  static async getTransactionById(id) {
    const [rows] = await db.execute(
      "SELECT t.*, p.pointId FROM transactions t LEFT JOIN users u ON t.userId = u.userId LEFT JOIN session s ON t.sessionId = s.sessionId LEFT JOIN booking b ON s.bookId = b.bookId LEFT JOIN points p ON b.pointId = p.pointId WHERE t.transactionId = ?",
      [id],
    );
    return rows[0];
  }

  static async createTransaction(transactionData) {
    const { transactionId, sessionId, userId, amount, paymentMethod, status } =
      transactionData;
    const [result] = await db.execute(
      "INSERT INTO transactions (transactionId, sessionId, userId, amount, paymentMethod, status) VALUES (?, ?, ?, ?, ?, ?)",
      [transactionId, sessionId, userId, amount, paymentMethod, status],
    );
    return result.insertId;
  }

  static async getTotal() {
    const [rows] = await db.execute(
      "SELECT SUM(amount) as total FROM transactions WHERE status = 'SUCCESS'",
    );
    return rows[0].total || 0;
  }

  static async getCount() {
    const [rows] = await db.execute(
      "SELECT COUNT(*) as total FROM transactions",
    );
    return rows[0].total || 0;
  }

  static async updateTransaction(id, updateData) {
    const { sessionId, userId, amount, paymentMethod, status } = updateData;
    let query = "UPDATE transactions SET ";
    const values = [];
    const updates = [];

    if (sessionId !== undefined) {
      updates.push("sessionId = ?");
      values.push(sessionId);
    }
    if (userId !== undefined) {
      updates.push("userId = ?");
      values.push(userId);
    }
    if (amount !== undefined) {
      updates.push("amount = ?");
      values.push(amount);
    }
    if (paymentMethod !== undefined) {
      updates.push("paymentMethod = ?");
      values.push(paymentMethod);
    }
    if (status !== undefined) {
      updates.push("status = ?");
      values.push(status);
    }

    query += updates.join(", ") + " WHERE transactionId = ?";
    values.push(id);

    await db.execute(query, values);
    return true;
  }

  static async deleteTransaction(id) {
    const [result] = await db.execute(
      "DELETE FROM transactions WHERE transactionId = ?",
      [id],
    );
    return result.affectedRows > 0;
  }
}

module.exports = Transaction;
