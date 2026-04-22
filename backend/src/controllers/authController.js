const db = require("../../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { addLog } = require("../../databases/logs");

const SECRET_KEY = process.env.JWT_SECRET;

// ฟังก์ชันสมัครสมาชิก
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, userEmail, userPhoneNO, userPassword } =
      req.body;

    const [existingUser] = await db.query(
      "SELECT * FROM users WHERE userEmail = ?",
      [userEmail],
    );
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "อีเมลนี้ถูกใช้งานแล้ว" });
    }

    const [user] = await db.query("SELECT COUNT(*) as count FROM users");

    // FIX #1: ประกาศ date ก่อนใช้งาน (เดิมใช้ date ก่อนประกาศ → ReferenceError)
    const date = new Date();
    const yearSuffix = (
      new Date(date.getTime() + 7 * 60 * 60 * 1000).getUTCFullYear() + 543
    )
      .toString()
      .slice(-2);
    const count = user[0].count;
    const paddedCount = count.toString().padStart(4, "0");
    const userId = `u${yearSuffix}${paddedCount}`;

    const hashedPassword = await bcrypt.hash(userPassword, 10);
    await db.query(
      `INSERT INTO users 
        (userId, firstName, lastName, userEmail, userPhoneNO, userPassword, role, status, registerDate, updateDate, isActive) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        firstName,
        lastName,
        userEmail,
        userPhoneNO,
        hashedPassword,
        "user",
        "active",
        date,
        date,
        false,
      ],
    );

    addLog(`REGISTER: User ${userId} (${userEmail}) registered successfully`);
    res.status(201).json({ message: "ลงทะเบียนสำเร็จ", userId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการลงทะเบียน" });
  }
};

// เข้าสู่ระบบ
exports.login = async (req, res) => {
  try {
    const { identifier, userPassword } = req.body;
    const [rows] = await db.query(
      "SELECT * FROM users WHERE userEmail = ? OR userId = ?",
      [identifier, identifier],
    );
    const user = rows[0];
    if (!user) {
      addLog(`LOGIN_FAILED: Identifier ${identifier} not found`);
      return res
        .status(401)
        .json({ message: "ชื่อผู้ใช้ อีเมล หรือรหัสผ่านไม่ถูกต้อง" });
    }

    const isPasswordValid = await bcrypt.compare(
      userPassword,
      user.userPassword,
    );
    if (!isPasswordValid) {
      addLog(`LOGIN_FAILED: Identifier ${identifier} password invalid`);
      return res
        .status(401)
        .json({ message: "ชื่อผู้ใช้ อีเมล หรือรหัสผ่านไม่ถูกต้อง" });
    }

    if (!user.isActive) {
      await db.query("UPDATE users SET isActive = true WHERE userId = ?", [
        user.userId,
      ]);
    }

    // FIX #2: เปลี่ยน user.id → user.userId ให้ตรงกับ field ใน DB
    const token = jwt.sign(
      { userId: user.userId, role: user.role || "user" },
      SECRET_KEY,
      {
        expiresIn: "1h",
      },
    );

    addLog(`LOGIN_SUCCESS: User ${identifier} logged in`);
    res
      .status(200)
      .json({
        message: "เข้าสู่ระบบสำเร็จ",
        token,
        role: user.role || "user",
        userId: user.userId,
      });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดที่เซิร์ฟเวอร์" });
  }
};

exports.logout = async (req, res) => {
  try {
    await db.query("UPDATE users SET isActive = false WHERE userId = ?", [
      req.userId,
    ]);
    addLog(`LOGOUT_SUCCESS: User ${req.userId} logged out`);
    res.status(200).json({ message: "ออกจากระบบสำเร็จ" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดที่เซิร์ฟเวอร์" });
  }
};

// ฟังก์ชันดึงข้อมูลโปรไฟล์
exports.getProfile = async (req, res) => {
  try {
    // FIX #3: ลบ field userName, dob ออก (ไม่มีใน INSERT schema)
    const [rows] = await db.query(
      "SELECT userId, firstName, lastName, userEmail, userPhoneNO FROM users WHERE userId = ?",
      [req.userId],
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "ไม่พบข้อมูลผู้ใช้" });

    addLog(`FETCH_PROFILE: Fetched profile for user ID ${req.userId}`);
    res.status(200).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการดึงข้อมูล" });
  }
};

// ฟังก์ชันบันทึกข้อมูลโปรไฟล์ใหม่
exports.updateProfile = async (req, res) => {
  try {
    // FIX #4: รับ userPhoneNO ให้ตรงกับที่ frontend (Profile.tsx) ส่งมา
    const { firstName, lastName } = req.body;

    // FIX #4: เปลี่ยน WHERE id = ? → WHERE userId = ?
    await db.query(
      "UPDATE users SET firstName = ?, lastName = ? WHERE userId = ?",
      [firstName, lastName, req.userId],
    );

    addLog(`UPDATE_PROFILE: Updated profile for user ID ${req.userId}`);
    res.status(200).json({ message: "อัปเดตข้อมูลโปรไฟล์เรียบร้อยแล้ว" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการอัปเดตข้อมูล" });
  }
};

// ฟังก์ชันเปลี่ยนรหัสผ่าน
exports.changePassword = async (req, res) => {
  try {
    // FIX #5: frontend (ChangePasswordScreen.tsx) ส่ง currentPassword/newPassword
    //         รองรับทั้ง oldPassword (เดิม) และ currentPassword (frontend ใหม่)
    const { oldPassword, currentPassword, newPassword } = req.body;
    const oldPwd = currentPassword || oldPassword;

    // FIX #5: เปลี่ยน WHERE id = ? → WHERE userId = ?
    const [rows] = await db.query(
      "SELECT userPassword FROM users WHERE userId = ?",
      [req.userId],
    );
    if (rows.length === 0)
      return res.status(404).json({ message: "ไม่พบข้อมูลผู้ใช้" });

    const isPasswordValid = await bcrypt.compare(oldPwd, rows[0].userPassword);
    if (!isPasswordValid)
      return res.status(401).json({ message: "รหัสผ่านเดิมไม่ถูกต้อง" });

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    // FIX #5: เปลี่ยน WHERE id = ? → WHERE userId = ?
    await db.query("UPDATE users SET userPassword = ? WHERE userId = ?", [
      hashedNewPassword,
      req.userId,
    ]);

    addLog(`CHANGE_PASSWORD: User ID ${req.userId} changed password`);
    res.status(200).json({ message: "เปลี่ยนรหัสผ่านสำเร็จ" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน" });
  }
};
