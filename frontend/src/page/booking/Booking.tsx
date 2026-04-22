import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiCalendar, FiClock, FiMapPin, FiZap } from "react-icons/fi";
import Navbar from "../../components/Navbar";
import { Alert } from "../../utils/Alert";
import api from "../../api/axios";
import "./Booking.css";

const Booking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const station = location.state?.station || null;

  const [bookingData, setBookingData] = useState({
    pointId: "",
    date: "",
    startTime: "",
    endTime: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const handleConfirm = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!bookingData.pointId || !bookingData.date || !bookingData.startTime || !bookingData.endTime) {
      Alert.showError("ข้อมูลไม่ครบ", "กรุณากรอกข้อมูลและเลือกจุดชาร์จให้ครบถ้วน");
      return;
    }

    try {
      await api.post('/bookings', bookingData);
      Alert.toastSuccess("จองคิวสำเร็จ");
      navigate('/success-booking');
    } catch (err: any) {
      Alert.showError("ข้อผิดพลาด", err.response?.data?.message || "จองคิวไม่สำเร็จ");
    }
  };

  return (
    <div className="booking-screen">
      <Navbar header="จองคิวจุดชาร์จ" type="back" />

      <main className="booking-main">
        <div className="station-glass-card mb-4">
          <div className="station-info-header">
            <FiMapPin className="pin-icon" />
            <h3 className="station-name">{station ? station.stationName : 'ไม่ได้เลือกสถานี'}</h3>
          </div>
          <div className="station-details">
            <p className="detail-item text-secondary-dim">เวลาเปิด-ปิด: {station ? `${station.openTime} - ${station.closeTime}` : 'ไม่มีข้อมูล'}</p>
            <p className="detail-item price-text">{station ? station.stationAddress : ''}</p>
          </div>
        </div>

        <form className="booking-glass-form">
          <div className="form-group-glass mb-4">
            <label className="glass-label">เลือกหัวชาร์จ</label>
            <div className="glass-input-container">
              <FiZap className="input-icon" />
              <select
                name="pointId"
                className="glass-input"
                style={{ appearance: 'none', background: 'transparent' }}
                value={bookingData.pointId}
                onChange={handleChange}
              >
                <option value="" disabled className="text-dark">-- เลือกหัวชาร์จ --</option>
                {station?.points?.map((pt: any, idx: number) => (
                  <option key={pt.pointId} value={pt.pointId} className="text-dark">
                    หัวที่ {idx + 1} - {pt.connectorType} ({pt.powerRating} kWh) - ฿{pt.price}/kWh
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group-glass mb-4">
            <label className="glass-label">เลือกวันที่จอง</label>
            <div className="glass-input-container">
              <FiCalendar className="input-icon" />
              <input
                type="date"
                name="date"
                className="glass-input"
                value={bookingData.date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-row-glass">
            <div className="form-group-glass mb-4">
              <label className="glass-label">เวลาเริ่มต้น</label>
              <div className="glass-input-container">
                <FiClock className="input-icon" />
                <input
                  type="time"
                  name="startTime"
                  className="glass-input"
                  value={bookingData.startTime}
                  onChange={handleChange}
                />
              </div>
              <small className="hint-text">ช่วงเวลา: 00:00 - 23:59</small>
            </div>

            <div className="form-group-glass mb-4">
              <label className="glass-label">เวลาสิ้นสุด</label>
              <div className="glass-input-container">
                <FiClock className="input-icon" />
                <input
                  type="time"
                  name="endTime"
                  className="glass-input"
                  value={bookingData.endTime}
                  onChange={handleChange}
                />
              </div>
              <small className="hint-text">ช่วงเวลา: 00:00 - 23:59</small>
            </div>
          </div>
        </form>
      </main>

      <footer className="booking-footer">
        <button className="confirm-booking-btn" onClick={handleConfirm}>
          ยืนยันการจอง
        </button>
      </footer>
    </div>
  );
};

export default Booking;
