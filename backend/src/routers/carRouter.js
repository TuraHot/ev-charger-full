const express = require("express");
const router = express.Router();
const carController = require("../controllers/carController");
const { verifyToken } = require("../middleware/auth");

// FIX: frontend (carme.tsx)   → POST /vehicles/add
router.post("/add", verifyToken, carController.addCar);

// FIX: frontend (CarNow.tsx)  → GET /vehicles/my
router.get("/my-car", verifyToken, carController.getMyCars);

// FIX: frontend (CarNow.tsx)  → DELETE /vehicles/:id
router.delete("/:id", verifyToken, carController.deleteCar);

module.exports = router;
