import { useState, useEffect } from 'react'
import { getStatusBadge, formatDate } from '../../utils/helper'
import { Alert } from '../../utils/Alert'
import api from '../../api/axios'

interface Session {
  sessionId: string;
  userId: string;
  pointId: number;
  startTimeActual: string;
  endTimeActual: string;
  energyConsumed: number;
  status: string;
  stationName?: string;
  connectorType?: string;
}

const SessionAdmin = () => {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const fetchSessions = async () => {
    try {
      const response = await api.get('/sessions/all')
      const data = response.data
      let sessionsData: Session[] = []
      if (Array.isArray(data)) sessionsData = data
      else if (data?.sessions) sessionsData = data.sessions
      else if (data?.data) sessionsData = data.data
      else if (typeof data === 'object') sessionsData = [data]
      setSessions(sessionsData)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSessions() }, [])

  // PAGINATION CALCULATION
  const totalPages = Math.ceil(sessions.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentSessions = sessions.slice(startIndex, startIndex + itemsPerPage)

  const handlePageChange = (page: number) => { 
    if (page >= 1 && page <= totalPages) setCurrentPage(page) 
  }

  if (loading) return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">ข้อมูลการชาร์จไฟฟ้าทั้งหมด (Sessions)</h2>
      <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
        <div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div>
      </div>
    </div>
  )

  if (error) return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">ข้อมูลการชาร์จไฟฟ้าทั้งหมด (Sessions)</h2>
      <div className="alert alert-danger"><i className="bi bi-exclamation-triangle-fill me-2"></i>Error: {error}</div>
    </div>
  )

  return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">ข้อมูลการชาร์จไฟฟ้าทั้งหมด (Sessions)</h2>
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">รายการประวัติการชาร์จจากทุกสถานี</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Session ID</th>
                <th>User ID</th>
                <th>Station</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Energy (kWh)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {currentSessions.map((s, i) => (
                <tr key={i}>
                  <td className="ps-4 fw-bold text-muted">{i + 1}</td>
                  <td>{s.userId}</td>
                  <td className="fw-bold text-primary">{s.stationName || '-'}</td>
                  <td>{formatDate(s.startTimeActual)}</td>
                  <td>{formatDate(s.endTimeActual)}</td>
                  <td className="fw-bold text-success">{s.energyConsumed}</td>
                  <td><span className={`badge rounded-pill bg-${getStatusBadge(s.status)}`}>{s.status}</span></td>
                </tr>
              ))}
              {currentSessions.length === 0 && (
                <tr>
                   <td colSpan={7} className="text-center text-muted py-4">ไม่พบข้อมูลการชาร์จ</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        <div className="card-footer bg-white py-3 d-flex justify-content-between align-items-center">
          <div className="text-muted">
            แสดง {sessions.length === 0 ? 0 : startIndex + 1}-{Math.min(startIndex + itemsPerPage, sessions.length)} จาก {sessions.length} รายการ
          </div>
          <nav>
            <ul className="pagination mb-0">
              <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => handlePageChange(currentPage - 1)}>ก่อนหน้า</button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => handlePageChange(page)}>{page}</button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={() => handlePageChange(currentPage + 1)}>ถัดไป</button>
              </li>
            </ul>
          </nav>
        </div>

      </div>
    </div>
  )
}

export default SessionAdmin
