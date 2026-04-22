import React, { useState, useEffect } from "react";
import { FiChevronDown, FiAlertCircle, FiClock, FiCalendar, FiX, FiCreditCard } from "react-icons/fi";
import Navbar from "../../components/Navbar";
import { Alert } from "../../utils/Alert";
import api from "../../api/axios";
import "./History.css";

interface Transaction {
  transactionId: string;
  transactionDate: string;
  amount: number;
  status: string;
  paymentMethod: string;
  sessionId: string;
}

interface Booking {
  bookId: number;
  userId: string;
  pointId: number;
  status: string;
  startTime: string;
  endTime: string;
  stationName?: string;
  connectorType?: string;
}

interface Session {
  sessionId: string;
  userId: string;
  pointId: number;
  startTimeActual: string;
  endTimeActual: string;
  energyConsumed: number;
  totalCost?: number;
  status: string;
  stationName?: string;
  connectorType?: string;
}

const History = () => {
  const [activeTab, setActiveTab] = useState<'sessions' | 'transactions' | 'bookings'>('sessions');

  const [historyData, setHistoryData] = useState<Transaction[]>([]);
  const [bookingData, setBookingData] = useState<Booking[]>([]);
  const [sessionData, setSessionData] = useState<Session[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      if (activeTab === 'transactions') {
        const res = await api.get('/transactions/my-history');
        setHistoryData(res.data.transactions || []);
      } else if (activeTab === 'bookings') {
        const res = await api.get('/bookings/my-bookings');
        setBookingData(res.data.bookings || []);
      } else if (activeTab === 'sessions') {
        const res = await api.get('/sessions/my-sessions');
        setSessionData(res.data.sessions || []);
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
      // Wait, if /sessions/my-sessions is 404 because server wasn't restarted or table missing, handle gracefully
      if ((err as any).response?.status === 404) {
        if (activeTab === 'sessions') setSessionData([]);
      } else {
        setError("ไม่สามารถโหลดข้อมูลได้");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1); // reset to page 1 on tab change
    fetchData();
    // eslint-disable-next-line
  }, [activeTab]);

  const handleCancelBooking = async (bookId: number) => {
    const confirm = await Alert.showConfirm("ยกเลิกการจอง", "คุณแน่ใจหรือไม่ที่จะยกเลิกการจองนี้?");
    if (!confirm.isConfirmed) return;
    
    try {
      await api.patch(`/bookings/${bookId}/cancel`);
      Alert.toastSuccess("ยกเลิกการจองสำเร็จ");
      fetchData(); // refresh
    } catch (err: any) {
      Alert.showError("เกิดข้อผิดพลาด", err.response?.data?.message || "ไม่สามารถยกเลิกการจองได้");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS': return '#4CAF50';
      case 'COMPLETED': return '#4CAF50';
      case 'CONFIRMED': return '#4CAF50';
      case 'PENDING': return '#FFD35B';
      case 'CHARGING': return '#FFD35B';
      case 'FAILED': return '#f44336';
      case 'CANCELLED': return '#f44336';
      default: return '#888';
    }
  };

  const translateStatus = (status: string) => {
    switch (status.toUpperCase()) {
      case 'SUCCESS': return 'เสร็จสิ้น';
      case 'COMPLETED': return 'ชาร์จเสร็จสิ้น';
      case 'CONFIRMED': return 'ยืนยันแล้ว';
      case 'PENDING': return 'รอดำเนินการ';
      case 'CHARGING': return 'กำลังชาร์จ';
      case 'FAILED': return 'ล้มเหลว';
      case 'CANCELLED': return 'ยกเลิกแล้ว';
      default: return status;
    }
  };

  // Pagination logic
  let currentList: any[] = [];
  if (activeTab === 'transactions') currentList = historyData;
  else if (activeTab === 'bookings') currentList = bookingData;
  else if (activeTab === 'sessions') currentList = sessionData;

  const totalPages = Math.ceil(currentList.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = currentList.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => { 
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const activeTabStyle = { flex: 1, padding: '10px 5px', fontSize: '12px', background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 'bold', transition: 'all 0.3s' };
  const inactiveTabStyle = { flex: 1, padding: '10px 5px', fontSize: '12px', background: 'transparent', color: 'rgba(255,255,255,0.6)', border: 'none', borderRadius: '10px', fontWeight: 'bold', transition: 'all 0.3s' };

  return (
    <div className="history-screen">
      <Navbar header="ประวัติการใช้งาน" />

      <main className="history-container">
        
        {/* Tabs */}
        <div className="history-tabs glass-panel mb-3" style={{ display: 'flex', padding: '5px', borderRadius: '15px', gap: '5px' }}>
          <button 
            onClick={() => setActiveTab('sessions')}
            style={activeTab === 'sessions' ? activeTabStyle : inactiveTabStyle}
          >
            การชาร์จ
          </button>
          <button 
            onClick={() => setActiveTab('transactions')}
            style={activeTab === 'transactions' ? activeTabStyle : inactiveTabStyle}
          >
            ชำระเงิน
          </button>
          <button 
            onClick={() => setActiveTab('bookings')}
            style={activeTab === 'bookings' ? activeTabStyle : inactiveTabStyle}
          >
            รายการจอง
          </button>
        </div>

        {loading && <div className="status-message">กำลังโหลดข้อมูล...</div>}
        {error && (
          <div className="status-message" style={{ color: '#ff4d4d', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <FiAlertCircle /> {error}
          </div>
        )}

        {!loading && !error && currentItems.length === 0 && (
          <div className="status-message" style={{ marginTop: '20px', color: 'gray' }}>
            ไม่พบข้อมูลในหมวดหมู่นี้
          </div>
        )}

        <section className="history-list">
          {/* SESSIONS RENDER */}
          {activeTab === 'sessions' && currentItems.map((item: Session) => (
            <div key={item.sessionId} className="history-glass-card" style={{ borderLeft: `4px solid ${getStatusColor(item.status)}` }}>
              <div className="card-top">
                <span className="datetime text-secondary-dim">
                  <FiCalendar style={{ marginRight: '5px' }}/>
                  {new Date(item.startTimeActual).toLocaleString('th-TH')}
                </span>
                <span 
                  className="status-badge" 
                  style={{ borderColor: getStatusColor(item.status), color: getStatusColor(item.status) }}
                >
                  {translateStatus(item.status)}
                </span>
              </div>
              <div className="card-bottom">
                <h4 className="location-name">{item.stationName || 'สถานีชาร์จ (ไม่ทราบชื่อ)'}</h4>
                <div style={{ marginTop: '8px', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                  <span>พลังงานที่ใช้:</span>
                  <span style={{ color: 'var(--primary-green)', fontWeight: 700 }}>{item.energyConsumed} kWh</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: '4px' }}>
                  Session: {item.sessionId}
                </div>
              </div>
            </div>
          ))}

          {/* TRANSACTIONS RENDER */}
          {activeTab === 'transactions' && currentItems.map((item: Transaction) => (
            <div key={item.transactionId} className="history-glass-card" style={{ borderLeft: `4px solid ${getStatusColor(item.status)}` }}>
              <div className="card-top">
                <span className="datetime text-secondary-dim">
                  <FiCreditCard style={{ marginRight: '5px' }}/>
                  {new Date(item.transactionDate).toLocaleString('th-TH')}
                </span>
                <span 
                  className="status-badge" 
                  style={{ borderColor: getStatusColor(item.status), color: getStatusColor(item.status) }}
                >
                  {translateStatus(item.status)}
                </span>
              </div>
              <div className="card-bottom">
                <h4 className="location-name">TXN: {item.transactionId}</h4>
                <div style={{ marginTop: '8px', fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', color: 'rgba(255,255,255,0.7)' }}>
                  <span>ยอดชำระ ({item.paymentMethod || 'CASH'}):</span>
                  <span style={{ color: 'var(--primary-green)', fontWeight: 700 }}>฿{item.amount}</span>
                </div>
              </div>
            </div>
          ))}

          {/* BOOKINGS RENDER */}
          {activeTab === 'bookings' && currentItems.map((b: Booking) => (
            <div key={b.bookId} className="history-glass-card" style={{ borderLeft: `4px solid ${getStatusColor(b.status)}` }}>
              <div className="card-top">
                <span className="datetime text-secondary-dim">
                  <FiClock style={{ marginRight: '5px' }}/>
                  {new Date(b.startTime).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })} 
                  {' - '} 
                  {new Date(b.endTime).toLocaleTimeString('th-TH', { timeStyle: 'short' })}
                </span>
                <span 
                  className="status-badge" 
                  style={{ borderColor: getStatusColor(b.status), color: getStatusColor(b.status) }}
                >
                  {translateStatus(b.status)}
                </span>
              </div>
              <div className="card-bottom">
                <h4 className="location-name" style={{ fontSize: '1rem', marginBottom: '4px' }}>
                  {b.stationName || 'สถานีชาร์จ (ไม่ทราบชื่อ)'}
                </h4>
                <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', marginBottom: '10px' }}>
                  หัวชาร์จ {b.connectorType || '-'}
                </div>

                {b.status !== 'CANCELLED' && b.status !== 'CONFIRMED' && (
                  <button 
                    onClick={() => handleCancelBooking(b.bookId)}
                    style={{ 
                      width: '100%', padding: '8px', borderRadius: '8px', 
                      background: 'rgba(244, 67, 54, 0.1)', color: '#f44336', 
                      border: '1px solid rgba(244, 67, 54, 0.3)', fontWeight: 'bold', 
                      display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    <FiX /> ยกเลิกการจอง
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* PAGINATION */}
        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px', paddingBottom: '20px' }}>
            <button 
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              style={{ padding: '5px 15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: currentPage === 1 ? 'rgba(255,255,255,0.2)' : '#fff', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}
            >
              ก่อนหน้า
            </button>
            <span style={{ alignSelf: 'center', color: '#fff', fontSize: '0.9rem' }}>{currentPage} / {totalPages}</span>
            <button 
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              style={{ padding: '5px 15px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: currentPage === totalPages ? 'rgba(255,255,255,0.2)' : '#fff', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}
            >
              ถัดไป
            </button>
          </div>
        )}

      </main>
    </div>
  );
};

export default History;
