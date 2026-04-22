const express = require('express');
const Station = require('../models/stationModel');
const Point = require('../models/pointModel');
const { addLog } = require('../../databases/logs');

const router = express.Router();

// GET /stations - ดึงข้อมูลสถานีชาร์จทั้งหมดพร้อมพิกัด
router.get('/', async (req, res) => {
  try {
    const stations = await Station.getAllStations();
    const points = await Point.getAllPoints();

    stations.forEach(station => {
      station.points = points.filter(p => p.stationId === station.stationId);
    });

    addLog('FETCH_STATIONS: Fetched all stations');
    res.json({ stations });
  } catch (error) {
    console.error('Error fetching stations:', error);
    addLog(`ERROR: Failed to fetch stations - ${error.message}`);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /stations/{id}/points - ดึงข้อมูลจุดชาร์จภายในสถานีที่เลือก
router.get('/:id/points', async (req, res) => {
  try {
    const stationId = req.params.id;
    const points = await Point.getPointsByStationId(stationId);
    addLog(`FETCH_POINTS: Fetched points for station ${stationId}`);
    res.json({ points });
  } catch (error) {
    console.error('Error fetching points:', error);
    addLog(`ERROR: Failed to fetch points for station ${req.params.id} - ${error.message}`);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;