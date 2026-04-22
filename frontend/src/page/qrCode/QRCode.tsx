import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";
import Navbar from "../../components/Navbar";
import { Alert } from "../../utils/Alert";
import api from "../../api/axios";
import "./QRCode.css";

const QRCode = () => {
  const navigate = useNavigate();
  const [isScanning, setIsScanning] = useState(true);
  const scannerRef = React.useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (isScanning && !scannerRef.current) {
      scannerRef.current = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
        false
      );

      scannerRef.current.render(
        (decodedText) => {
          console.log("QR Code Scanned:", decodedText);
          handleTriggerCharge();
          if (scannerRef.current) {
             scannerRef.current.clear().catch(e => console.error(e));
             scannerRef.current = null;
          }
        },
        (error) => {
          // Ignore standard scanning errors
        }
      );
    }

    return () => {
      // Always cleanup on unmount
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Failed to clear scanner", err));
        scannerRef.current = null;
      }
    };
  }, [isScanning]);

  const handleTriggerCharge = async () => {
    if (!isScanning) return; // Prevent double trigger
    setIsScanning(false);
    
    try {
      // 1. Create a charging session
      const now = new Date();
      
      const payload = {
        bookId: 4,
        vehicleId: 1, 
        startTimeActual: now.toISOString().slice(0, 19).replace('T', ' '),
        endTimeActual: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' '), // 2 hours mock
        energyConsumed: +(Math.random() * 20 + 10).toFixed(2),
        totalCost: 100,
        status: "CHARGING"
      };

      const res = await api.post('/sessions', payload);
      const sessionId = res.data.sessionId;

      if (!sessionId) {
        throw new Error('ไม่พบข้อมูลรหัสรอบชาร์จ (Session ID)');
      }

      // 2. Wait 5 seconds (Simulating charging)
      Alert.toastSuccess("เริ่มการชาร์จ กรุณารอสักครู่ (จำลอง 5 วินาที)...");
      
      setTimeout(() => {
        // 3. Charging complete
        Alert.showSuccess("ชาร์จสำเร็จ", "รถของคุณชาร์จเต็มแล้ว ระบบกำลังพาไปหน้าชำระเงิน")
        .then(() => {
          // 4. Navigate to Payment
          navigate('/payment/qr', {
             state: { 
               sessionId: sessionId
             }
          });
        });
      }, 5000);

    } catch (err) {
      Alert.showError("ข้อผิดพลาด", "ไม่สามารถเริ่มการชาร์จได้ กรุณาลองใหม่");
      setIsScanning(true); // Re-enable scan
    }
  }

  return (
    <div className="qr-screen-container">
      <Navbar header="QR CODE" type="back" />

      <main className="qr-content">
        <div className="scanner-frame-wrapper" style={{ minHeight: '300px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          
          <div id="reader" style={{ width: '100%', maxWidth: '350px', background: '#fff', borderRadius: '15px', overflow: 'hidden' }}></div>

          {!isScanning && (
            <div style={{ position: 'absolute', color: 'var(--primary-green)', fontWeight: 'bold' }}>
              กำลังประมวลผล...
            </div>
          )}
        </div>

        <div className="instruction-text" style={{ marginTop: '20px' }}>
          <p>ข้อแนะนำการชาร์จ</p>
          <p>เสียบหัวชาร์จและทำการ</p>
          <p>สแกน QR CODE</p>
          <button 
            onClick={handleTriggerCharge} 
            disabled={!isScanning}
            style={{ marginTop: '10px', background: 'rgba(255,255,255,0.2)', border: '1px solid #fff', color: '#fff', padding: '10px 20px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
            จำลองเริ่มการชาร์จ (กรณีไม่มี QR)
          </button>
        </div>
      </main>
    </div>
  );
};

export default QRCode;
