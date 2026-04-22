const express = require("express");
const router = express.Router();
const Session = require("../models/sessionModel");
const { verifyToken, demoAuth } = require("../middleware/auth");
const { addLog } = require("../../databases/logs");

// GET /sessions/my-sessions (User)
router.get("/my-sessions", verifyToken, async (req, res) => {
  try {
    const userId = req.userId;
    const sessions = await Session.getSessionsByUser(userId);
    res.status(200).json({ sessions });
  } catch (err) {
    console.error("Error fetching user sessions:", err);
    res.status(500).json({ message: "Error retrieving sessions" });
  }
});

// GET /sessions/all (Admin)
router.get("/all", demoAuth, async (req, res) => {
  try {
    const sessions = await Session.getAllSessions();
    res.status(200).json({ sessions });
  } catch (err) {
    console.error("Error fetching all sessions:", err);
    res.status(500).json({ message: "Error retrieving sessions" });
  }
});

// POST /sessions
router.post("/", verifyToken, async (req, res) => {
  try {
    const userId = req.userId;
    let {
      bookId,
      vehicleId,
      startTimeActual,
      endTimeActual,
      energyConsumed,
      totalCost,
      status,
    } = req.body;

    energyConsumed = energyConsumed.toFixed(2);
    totalCost = totalCost.toFixed(2);

    const sessionId = await Session.createSession({
      bookId,
      userId,
      vehicleId,
      startTimeActual,
      endTimeActual,
      energyConsumed,
      totalCost,
      status,
    });

    addLog(`SESSION_CREATED: ${sessionId} by User ${userId}`);
    res
      .status(201)
      .json({ message: "Session created successfully", sessionId, bookId });
  } catch (err) {
    console.error("Error creating session:", err);
    res.status(500).json({ message: "Error creating session" });
  }
});

// GET /sessions/:id
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const session = await Session.getSessionById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: "Session not found" });
    }
    // Verify user owns this session or is admin demo (optional strict checking)
    res.status(200).json({ session });
  } catch (err) {
    console.error("Error fetching session:", err);
    res.status(500).json({ message: "Error fetching session" });
  }
});

// PUT /sessions/:id
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const { endTimeActual, energyConsumed, totalCost, status } = req.body;
    energyConsumed = energyConsumed.toFixed(2);
    totalCost = totalCost.toFixed(2);
    const success = await Session.updateSession(req.params.id, {
      endTimeActual,
      energyConsumed,
      totalCost,
      status,
    });
    if (!success) {
      return res
        .status(404)
        .json({ message: "Session not found or update failed" });
    }
    addLog(`SESSION_UPDATED: ${req.params.id} | Status: ${status}`);
    res.status(200).json({ message: "Session updated successfully" });
  } catch (err) {
    console.error("Error updating session:", err);
    res.status(500).json({ message: "Error updating session" });
  }
});

module.exports = router;
