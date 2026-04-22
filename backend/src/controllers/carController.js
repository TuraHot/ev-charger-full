const db = require('../../config/db');
const { addLog } = require('../../databases/logs');

// ฟังก์ชันเพิ่มรถใหม่
exports.addCar = async (req, res) => {
  try {
    // FIX: frontend (carme.tsx) ส่ง model, chargerType, licensePlate, province
    const { model, province, chargerType, licensePlate } = req.body;
    const userId = req.userId;

    const [existingCar] = await db.query(
      'SELECT * FROM vehicles WHERE licensePlate = ?',
      [licensePlate]
    );
    if (existingCar.length > 0) {
      return res.status(400).json({ message: 'รถทะเบียนนี้ถูกเพิ่มในระบบแล้ว' });
    }

    // FIX: ลบ vehicleId = 'aaa' ที่ hardcode ออก (DB จัดการ AUTO_INCREMENT เอง)
    await db.query(
      'INSERT INTO vehicles (userId, licensePlate, province, model, chargerType) VALUES (?, ?, ?, ?, ?)',
      [userId, licensePlate, province, model, chargerType]
    );

    addLog(`ADD_CAR: Added car ${licensePlate} for user ID ${userId}`);
    res.status(201).json({ message: 'เพิ่มรถยนต์สำเร็จ' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการเพิ่มรถ' });
  }
};

// ฟังก์ชันดึงรายการรถของฉัน
exports.getMyCars = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT vehicleId AS Id, model AS Name, licensePlate, chargerType AS Type, province AS Province FROM vehicles WHERE userId = ?',
      [req.userId]
    );
    addLog(`FETCH_CARS: Fetched cars for user ID ${req.userId}`);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลรถยนต์' });
  }
};

// ฟังก์ชันลบรถออกจากระบบ
exports.deleteCar = async (req, res) => {
  try {
    const vehicleId = req.params.id;
    const userId = req.userId;
    const [result] = await db.query(
      'DELETE FROM vehicles WHERE vehicleId = ? AND userId = ?',
      [vehicleId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'ไม่พบรถยนต์หรือไม่มีสิทธิ์ลบ' });
    }

    addLog(`DELETE_CAR: Deleted car ${vehicleId} for user ID ${userId}`);
    res.json({ message: 'ลบรถยนต์สำเร็จ' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'เกิดข้อผิดพลาดในการลบรถ' });
  }
};
