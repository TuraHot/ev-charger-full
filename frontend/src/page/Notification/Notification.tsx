import { useNavigate } from "react-router-dom";
import {
  FiCheckCircle,
  FiInfo,
  FiClock,
  FiZap,
} from "react-icons/fi";
import Navbar from "../../components/Navbar";
import "./Notification.css";

const Notification = () => {
  const navigate = useNavigate();

  const notifications = [
    {
      id: 1,
      type: "success",
      title: "ชาร์จแบตเตอรี่เสร็จสิ้น",
      detail:
        "รถของคุณชาร์จเต็ม 100% แล้วที่สถานี PTT บางนา กรุณาชำระเงิน",
      time: "เมื่อสักครู่",
      isUnread: true,
    },
    {
      id: 2,
      type: "booking",
      title: "ใกล้ถึงเวลาจองของคุณ",
      detail: "คุณมีการจองที่สถานี ATM บางบัว เวลา 20:00 น.",
      time: "1 ชั่วโมงที่แล้ว",
      isUnread: true,
    },
    {
      id: 3,
      type: "info",
      title: "อัปเดตระบบเวอร์ชั่นใหม่",
      detail: "เราได้ปรับปรุงประสิทธิภาพการค้นหาสถานีให้ดียิ่งขึ้น",
      time: "เมื่อวาน",
      isUnread: false,
    },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <FiCheckCircle className="noti-icon success-icon" size={24} />;
      case "booking":
        return <FiClock className="noti-icon booking-icon" size={24} />;
      case "promo":
        return <FiZap className="noti-icon promo-icon" size={24} />;
      default:
        return <FiInfo className="noti-icon info-icon" size={24} />;
    }
  };

  const markAllReadBtn = (
    <span className="noti-read-all" onClick={() => console.log('Mark all as read')}>
      อ่านทั้งหมด
    </span>
  );

  return (
    <div className="notification-screen-container">
      <Navbar header="การแจ้งเตือน" type="back" rightIcon={markAllReadBtn} />

      <main className="noti-list">
        {notifications.map((item) => (
          <div
            key={item.id}
            className={`noti-card ${item.isUnread ? "unread" : ""}`}
          >
            <div className="noti-icon-wrapper">{getIcon(item.type)}</div>

            <div className="noti-content-wrapper">
              <div className="noti-title-row">
                <h6 className="noti-title">{item.title}</h6>
                <small className="noti-time">{item.time}</small>
              </div>
              <p className="noti-detail">{item.detail}</p>
            </div>

            {item.isUnread && <div className="unread-dot"></div>}
          </div>
        ))}

        {notifications.length === 0 && (
          <div className="empty-noti">
            <p>ไม่มีการแจ้งเตือนใหม่</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Notification;
