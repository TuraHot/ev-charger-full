import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import api from "../../api/axios";
import { OwnedCar } from "../../types";
import Navbar from "../../components/Navbar";
import { Alert } from "../../utils/Alert";
import "./CarNow.css";

function CarNowScreen() {
  const navigate = useNavigate();
  const [cars, setCars] = useState<OwnedCar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const res = await api.get("/vehicles/my-car");
        setCars(Array.isArray(res.data) ? res.data : (res.data.vehicles ?? []));
      } catch {
        setError("");
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  const handleDelete = async (id: number) => {
    const result = await Alert.showConfirm(
      "ลบรถยนต์",
      "ต้องการลบรถคันนี้หรือไม่?",
    );
    if (!result.isConfirmed) return;
    try {
      await api.delete(`/vehicles/${id}`);
      setCars(cars.filter((c) => c.Id !== id));
      await Alert.showSuccess("สำเร็จ", "ลบรถสำเร็จ!");
    } catch {
      Alert.showError("ข้อผิดพลาด", "ไม่สามารถลบรถได้");
    }
  };

  const addCarIcon = (
    <div className="nav-action-icon" onClick={() => navigate("/mycar")}>
      <FiPlus
        size={26}
        className="icon-glow"
        style={{ color: "var(--primary-green)" }}
      />
    </div>
  );

  return (
    <div className="carnow-container">
      <Navbar header="รถของฉัน" type="back" rightIcon={addCarIcon} />

      <main className="carnow-main">
        {loading && <div className="status-message">กำลังโหลดข้อมูล...</div>}
        {error && (
          <div className="status-message" style={{ color: "#ff4d4d" }}>
            {error}
          </div>
        )}

        {!loading && !error && cars.length === 0 && (
          <div className="empty-garage-container">
            <span className="empty-icon">🚗</span>
            <p className="empty-text">ยังไม่มีรถในระบบของคุณ</p>
            <button
              className="add-first-car-btn"
              onClick={() => navigate("/mycar")}
            >
              เพิ่มรถคันแรกเลย
            </button>
          </div>
        )}

        <div className="car-list">
          {cars.map((car) => (
            <div key={car.Id} className="car-card">
              <div className="car-details">
                <h3 className="car-name">{car.Name}</h3>
                <span className="car-meta">
                  ป้ายทะเบียน: {car.licensePlate}
                </span>
                <span className="car-meta">จังหวัด: {car.Province}</span>
                <span className="car-meta">หัวชาร์จ: {car.Type}</span>
              </div>
              <button
                className="delete-btn"
                onClick={() => handleDelete(car.Id)}
              >
                <FiTrash2 size={22} />
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default CarNowScreen;
