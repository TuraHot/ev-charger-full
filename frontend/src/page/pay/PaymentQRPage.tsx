import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { Alert } from "../../utils/Alert";
import api from "../../api/axios";
import "./shumra.css";

interface PaymentState {
  sessionId?: string;
}

const PaymentQRPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const state = (location.state as PaymentState) || {};
  const sessionId = state.sessionId;

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    if (!sessionId) {
      Alert.showError("ไม่พบข้อมูล", "เกิดข้อผิดพลาดในการโหลดรอบชาร์จ");
      navigate("/home");
      return;
    }

    const fetchSession = async () => {
      try {
        const res = await api.get(`/sessions/${sessionId}`);
        setSession(res.data.session);
      } catch (err) {
        Alert.showError("ข้อผิดพลาด", "ไม่สามารถเชื่อมต่อระบบใบแจ้งหนี้ได้");
        navigate("/home");
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [sessionId, navigate]);

  const handlePaymentSuccess = async () => {
    if (!session) return;

    const confirm = await Alert.showConfirm(
      "ยืนยันชำระเงิน",
      "จำลองการชำระเงินสำเร็จใช่หรือไม่?",
    );
    if (confirm.isConfirmed) {
      setLoading(true);
      try {
        // 1. Update session status to COMPLETED
        await api.put(`/sessions/${sessionId}`, { status: "COMPLETED" });

        // 2. Create the associated Transaction
        await api.post("/transactions/pay", {
          sessionId: sessionId,
          userId: session.userId,
          amount: session.totalCost,
          paymentMethod: "QR",
          status: "SUCCESS",
        });

        Alert.showSuccess("ชำระเงินสำเร็จ", "ขอบคุณที่ใช้บริการ EV Charger");
        navigate("/home");
      } catch (err) {
        Alert.showError("ข้อผิดพลาด", "ไม่สามารถพิมพ์ใบเสร็จและชำระเงินได้");
      } finally {
        setLoading(false);
      }
    }
  };

  if (loading || !session) {
    return (
      <div
        className="shumra-container"
        style={{
          minHeight: "100vh",
          background: "var(--bg-dark)",
          color: "#fff",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <h2>กำลังโหลดข้อมูล...</h2>
      </div>
    );
  }

  return (
    <div
      className="shumra-container"
      style={{
        minHeight: "100vh",
        background: "var(--bg-dark)",
        color: "#fff",
      }}
    >
      <Navbar header="ชำระค่าบริการ" type="back" />

      <main
        style={{
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <h3 style={{ marginBottom: "5px" }}>ยอดชำระของคุณ</h3>
        <h1
          style={{
            color: "var(--primary-green)",
            fontSize: "3rem",
            fontWeight: "bold",
            marginBottom: "20px",
          }}
        >
          ฿{session.totalCost}
        </h1>

        <div
          style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "15px",
            padding: "20px",
            width: "100%",
            maxWidth: "350px",
            marginBottom: "30px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <span style={{ color: "gray" }}>Session ID</span>
            <span>{session.sessionId}</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <span style={{ color: "gray" }}>ปริมาณที่ชาร์จได้</span>
            <span>{session.energyConsumed} kWh</span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <span style={{ color: "gray" }}>เวลาเริ่มต้น</span>
            <span>
              {new Date(session.startTimeActual).toLocaleTimeString("th-TH")}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <span style={{ color: "gray" }}>เวลาสิ้นสุด</span>
            <span>
              {new Date(session.endTimeActual).toLocaleTimeString("th-TH")}
            </span>
          </div>
          <hr style={{ borderColor: "rgba(255,255,255,0.2)" }} />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: "bold",
              fontSize: "1.2rem",
            }}
          >
            <span>ยอดรวม</span>
            <span style={{ color: "var(--primary-green)" }}>
              ฿{session.totalCost}
            </span>
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            padding: "20px",
            borderRadius: "15px",
            marginBottom: "30px",
          }}
        >
          <img
            src={`https://promptpay.io/0812345678/${session.totalCost}.png`}
            alt="PromptPay QR"
            style={{ width: "200px", height: "200px" }}
          />
          <p
            style={{
              color: "#000",
              textAlign: "center",
              marginTop: "10px",
              fontWeight: "bold",
            }}
          >
            แสกนเพื่อชำระเงิน
          </p>
        </div>

        <button
          onClick={handlePaymentSuccess}
          disabled={loading}
          style={{
            width: "100%",
            maxWidth: "350px",
            padding: "15px",
            borderRadius: "10px",
            background: "var(--primary-green)",
            color: "#000",
            fontWeight: "bold",
            border: "none",
            fontSize: "1.1rem",
          }}
        >
          {loading ? "กำลังบันทึก..." : "จำลองการจ่ายสำเร็จ"}
        </button>
      </main>
    </div>
  );
};

export default PaymentQRPage;
