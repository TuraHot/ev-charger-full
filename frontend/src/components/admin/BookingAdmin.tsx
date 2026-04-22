import { useState, useEffect } from 'react'
import { getStatusBadge, formatDate } from '../../utils/helper'
import { Alert } from '../../utils/Alert'
import api from '../../api/axios'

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

const BookingAdmin = () => {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const fetchBookings = async () => {
    try {
      const response = await api.get('/admin/bookings')
      const data = response.data
      let bookingsData: Booking[] = []
      if (Array.isArray(data)) bookingsData = data
      else if (data?.bookings) bookingsData = data.bookings
      else if (data?.data) bookingsData = data.data
      else if (typeof data === 'object') bookingsData = [data]
      setBookings(bookingsData)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBookings() }, [])

  const totalPages = Math.ceil(bookings.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const currentBookings = bookings.slice(startIndex, startIndex + itemsPerPage)

  const handlePageChange = (page: number) => { if (page >= 1 && page <= totalPages) setCurrentPage(page) }

  const handleCancelBooking = async (bookId: number) => {
    const result = await Alert.showConfirm('ยกเลิกการจอง', `ยืนยันการยกเลิกรายการจอง #${bookId} หรือไม่?`)
    if (!result.isConfirmed) return
    setLoading(true)
    try {
      await api.patch(`/admin/bookings/${bookId}/cancel`)
      Alert.toastSuccess('ยกเลิกรายการจองสำเร็จ')
      fetchBookings()
    } catch (err) {
      Alert.showError('ข้อผิดพลาด', 'Error: ' + (err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">รายการจองคิวทั้งหมด</h2>
      <div className="d-flex justify-content-center align-items-center" style={{ height: '200px' }}>
        <div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div>
      </div>
    </div>
  )

  if (error) return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">รายการจองคิวทั้งหมด</h2>
      <div className="alert alert-danger"><i className="bi bi-exclamation-triangle-fill me-2"></i>Error: {error}</div>
    </div>
  )

  return (
    <div className="container-fluid p-4">
      <h2 className="fw-bold mb-4">รายการจองคิวทั้งหมด</h2>
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">ข้อมูลการจองคิวชาร์จรถไฟฟ้า</h5>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-4">Booking ID</th>
                <th>User ID</th>
                <th>Station</th>
                <th>Port Type</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Status</th>
                <th className="text-end pe-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {currentBookings.map((b, i) => (
                <tr key={i}>
                  <td className="ps-4 fw-bold">BK-{b.bookId.toString().padStart(4,'0')}</td>
                  <td>{b.userId}</td>
                  <td className="fw-bold text-primary">{b.stationName || '-'}</td>
                  <td>{b.connectorType || '-'}</td>
                  <td>{formatDate(b.startTime)}</td>
                  <td>{formatDate(b.endTime)}</td>
                  <td><span className={`badge rounded-pill bg-${getStatusBadge(b.status)}`}>{b.status}</span></td>
                  <td className="text-end pe-4">
                    {b.status !== 'CANCELLED' && (
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleCancelBooking(b.bookId)}>
                        <i className="bi bi-x-circle"></i> Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {currentBookings.length === 0 && (
                <tr>
                   <td colSpan={8} className="text-center text-muted py-4">ไม่พบข้อมูลการจอง</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="card-footer bg-white py-3 d-flex justify-content-between align-items-center">
          <div className="text-muted">แสดง {bookings.length > 0 ? startIndex + 1 : 0}-{Math.min(startIndex + itemsPerPage, bookings.length)} จาก {bookings.length} รายการ</div>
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

export default BookingAdmin
