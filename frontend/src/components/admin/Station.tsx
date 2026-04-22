import { useState, useEffect } from 'react'
import { Modal, Button, Form, Table } from 'react-bootstrap'
import { getStatusBadge } from '../../utils/helper'
import { Station as StationType, ChargingPoint } from '../../types'
import { Alert } from '../../utils/Alert'
import api from '../../api/axios'

const emptyStation: StationType = { stationId: 0, stationName: '', stationAddress: '', latitude: '', longitude: '', openTime: '', closeTime: '', points: [] }
const emptyPoint: ChargingPoint = { pointId: 0, connectorType: 'AC Type 2', powerRating: '', price: '', status: 'Available' }

const Station = () => {
  const [stations, setStations] = useState<StationType[]>([])
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [isEditingPoint, setIsEditingPoint] = useState(false)
  const [showPointsModal, setShowPointsModal] = useState(false)
  const [showAddPointModal, setShowAddPointModal] = useState(false)
  const [selectedStationPoints, setSelectedStationPoints] = useState<StationType | null>(null)
  const [currentPoint, setCurrentPoint] = useState<ChargingPoint>(emptyPoint)
  const [currentStation, setCurrentStation] = useState<StationType>(emptyStation)

  const fetchStations = async () => {
    try {
      const res = await api.get('/stations')
      // Map API points structure if necessary, depending on DB return logic.
      // Since GET /stations doesn't return points directly, we handle points in handleManagePoints
      setStations(res.data.stations || [])
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to fetch stations')
    }
  }

  useEffect(() => {
    fetchStations()
  }, [])

  const handleShowAdd = () => { setIsEditing(false); setCurrentStation(emptyStation); setShowModal(true) }
  const handleShowEdit = (station: StationType) => { setIsEditing(true); setCurrentStation(station); setShowModal(true) }
  
  const handleDelete = async (id: number) => { 
    const result = await Alert.showConfirm('ลบสถานี', 'ลบสถานีนี้หรือไม่?')
    if (!result.isConfirmed) return
    try {
      await api.delete(`/admin/stations/${id}`)
      setStations(stations.filter((s) => s.stationId !== id))
      Alert.toastSuccess('ลบสถานีสำเร็จ')
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to delete station')
    }
  }

  const handleSaveStation = async () => {
    try {
      if (isEditing) {
        await api.put(`/admin/stations/${currentStation.stationId}`, currentStation)
        setStations(stations.map((s) => (s.stationId === currentStation.stationId ? currentStation : s)))
      } else {
        const res = await api.post('/admin/stations', currentStation)
        setStations([...stations, { ...currentStation, stationId: res.data.stationId }])
      }
      setShowModal(false)
      Alert.toastSuccess(isEditing ? 'อัปเดตสถานีสำเร็จ' : 'เพิ่มสถานีสำเร็จ')
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to save station')
    }
  }

  const handleManagePoints = async (station: StationType) => { 
    try {
      const res = await api.get(`/stations/${station.stationId}/points`)
      setSelectedStationPoints({ ...station, points: res.data.points || [] })
      setShowPointsModal(true)
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to fetch points for this station')
    }
  }
  
  const handleShowAddPoint = () => { setIsEditingPoint(false); setCurrentPoint(emptyPoint); setShowAddPointModal(true) }
  const handleShowEditPoint = (pt: ChargingPoint) => { setIsEditingPoint(true); setCurrentPoint(pt); setShowAddPointModal(true) }

  const handleSavePoint = async () => {
    if (!selectedStationPoints) return
    try {
      if (isEditingPoint) {
        await api.put(`/admin/points/${currentPoint.pointId}`, currentPoint)
        const updatedPoints = selectedStationPoints.points?.map(p => p.pointId === currentPoint.pointId ? currentPoint : p)
        setSelectedStationPoints({ ...selectedStationPoints, points: updatedPoints })
        setStations(stations.map(s => s.stationId === selectedStationPoints.stationId ? { ...s, points: updatedPoints } : s))
        Alert.toastSuccess('อัปเดตจุดชาร์จสำเร็จ')
      } else {
        const newPointData = { ...currentPoint, stationId: selectedStationPoints.stationId }
        const res = await api.post('/admin/points', newPointData)
        const newPoint = { ...newPointData, pointId: res.data.pointId }
        const updatedPoints = [...(selectedStationPoints.points || []), newPoint]
        setSelectedStationPoints({ ...selectedStationPoints, points: updatedPoints })
        setStations(stations.map(s => s.stationId === selectedStationPoints.stationId ? { ...s, points: updatedPoints } : s))
        Alert.toastSuccess('เพิ่มจุดชาร์จสำเร็จ')
      }
      setShowAddPointModal(false)
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to save point')
    }
  }

  const handleDeletePoint = async (pointId: number) => {
    const result = await Alert.showConfirm('ลบจุดชาร์จ', 'ต้องการลบจุดชาร์จนี้หรือไม่?')
    if (!result.isConfirmed || !selectedStationPoints) return
    try {
      await api.delete(`/admin/points/${pointId}`)
      const updatedPoints = selectedStationPoints.points.filter((p) => p.pointId !== pointId)
      setSelectedStationPoints({ ...selectedStationPoints, points: updatedPoints })
      Alert.toastSuccess('ลบจุดชาร์จสำเร็จ')
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to delete point')
    }
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div><h2 className="fw-bold">Station Management</h2><p className="text-muted">จัดการสถานีชาร์จและจุดชาร์จ</p></div>
        <button className="btn btn-primary" onClick={handleShowAdd}><i className="bi bi-plus-lg me-2"></i>เพิ่มสถานี</button>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3"><h5 className="mb-0 fw-bold">สถานีทั้งหมด</h5></div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr><th className="ps-4">ID</th><th>ชื่อสถานี</th><th>ที่อยู่</th><th>ละติจูด/ลองจิจูด</th><th>จุดชาร์จ</th><th>เวลาเปิด/ปิด</th><th className="text-end pe-4"></th></tr>
            </thead>
            <tbody>
              {stations.map((st, index) => (
                <tr key={st.stationId}>
                  <td className="ps-4 text-muted">#{index + 1}</td>
                  <td><span className="fw-bold">{st.stationName}</span></td>
                  <td className="small text-muted">{st.stationAddress}</td>
                  <td className="small text-muted">{st.latitude}N, {st.longitude}E</td>
                  <td><span className="badge bg-info text-dark border">{st.points?.length ?? 0} จุดชาร์จ</span></td>
                  <td>{st.openTime === '24 ชั่วโมง' ? 'เปิด 24 ชั่วโมง' : `${st.openTime} - ${st.closeTime}`}</td>
                  <td className="text-end pe-4">
                    <button className="btn btn-sm btn-outline-success me-2" onClick={() => handleManagePoints(st)}><i className="bi bi-plug-fill"></i></button>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleShowEdit(st)}><i className="bi bi-pencil-square"></i></button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(st.stationId)}><i className="bi bi-trash"></i></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Station Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton><Modal.Title>{isEditing ? 'แก้ไขสถานี' : 'เพิ่มสถานีใหม่'}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            {[
              { label: 'ชื่อสถานี', field: 'stationName' as const },
              { label: 'ที่อยู่', field: 'stationAddress' as const },
              { label: 'ละติจูด', field: 'latitude' as const },
              { label: 'ลองจิจูด', field: 'longitude' as const },
            ].map(({ label, field }) => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{label}</Form.Label>
                <Form.Control type="text" value={currentStation[field] as string} onChange={(e) => setCurrentStation({ ...currentStation, [field]: e.target.value })} />
              </Form.Group>
            ))}
            <div className="row">
              <div className="col-6 mb-3">
                <Form.Label>เวลาเปิด</Form.Label>
                <Form.Control type="time" value={currentStation.openTime} onChange={(e) => setCurrentStation({ ...currentStation, openTime: e.target.value })} />
              </div>
              <div className="col-6 mb-3">
                <Form.Label>เวลาปิด</Form.Label>
                <Form.Control type="time" value={currentStation.closeTime} onChange={(e) => setCurrentStation({ ...currentStation, closeTime: e.target.value })} />
              </div>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>ยกเลิก</Button>
          <Button variant="primary" onClick={handleSaveStation}>บันทึกสถานี</Button>
        </Modal.Footer>
      </Modal>

      {/* Points Modal */}
      <Modal show={showPointsModal} onHide={() => setShowPointsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>จุดชาร์จ @<span className="text-primary">{selectedStationPoints?.stationName}</span></Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex justify-content-end mb-3">
            <Button variant="success" size="sm" onClick={handleShowAddPoint}><i className="bi bi-plus-lg me-2"></i>เพิ่มจุดชาร์จ</Button>
          </div>
          <Table bordered hover>
            <thead className="table-light">
              <tr><th>ID</th><th>ประเภท</th><th>กำลังไฟ</th><th>ราคา/หน่วย</th><th>สถานะ</th><th></th></tr>
            </thead>
            <tbody>
              {selectedStationPoints?.points?.length ? (
                selectedStationPoints.points.map((pt, index) => (
                  <tr key={pt.pointId}>
                    <td>#{index + 1}</td>
                    <td><span className="badge bg-secondary">{pt.connectorType}</span></td>
                    <td>{pt.powerRating} kWh</td>
                    <td>฿ {pt.price}</td>
                    <td><span className={`badge rounded-pill bg-${getStatusBadge(pt.status)}`}>{pt.status}</span></td>
                    <td className="d-flex gap-2 justify-content-center"><Button variant="link" className="text-primary p-0" onClick={() => handleShowEditPoint(pt)}><i className="bi bi-pencil-square"></i></Button><Button variant="link" className="text-danger p-0" onClick={() => handleDeletePoint(pt.pointId)}><i className="bi bi-trash"></i></Button></td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={6} className="text-center text-muted">ไม่พบจุดชาร์จ</td></tr>
              )}
            </tbody>
          </Table>
        </Modal.Body>
      </Modal>

      {/* Add/Edit Point Modal */}
      <Modal show={showAddPointModal} onHide={() => setShowAddPointModal(false)} centered>
        <Modal.Header closeButton className="bg-success text-white"><Modal.Title className="fs-5">{isEditingPoint ? 'Edit Charging Point' : 'Add New Charging Point'}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Connector Type</Form.Label>
              <Form.Select value={currentPoint.connectorType} onChange={(e) => setCurrentPoint({ ...currentPoint, connectorType: e.target.value })}>
                <option>Type 2 / AC</option><option>CCS2 / DC</option><option>CHAdeMO / DC</option>
              </Form.Select>
            </Form.Group>
            <div className="row">
              <div className="col-6 mb-3">
                <Form.Label>Power Rating (kWh)</Form.Label>
                <Form.Control type="text" placeholder="เช่น 22" value={currentPoint.powerRating} onChange={(e) => setCurrentPoint({ ...currentPoint, powerRating: e.target.value })} />
              </div>
              <div className="col-6 mb-3">
                <Form.Label>Price (THB/kWh)</Form.Label>
                <Form.Control type="number" placeholder="เช่น 7.5" value={currentPoint.price as string} onChange={(e) => setCurrentPoint({ ...currentPoint, price: e.target.value })} />
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label>Initial Status</Form.Label>
              <Form.Select value={currentPoint.status} onChange={(e) => setCurrentPoint({ ...currentPoint, status: e.target.value })}>
                <option value="Available">Available</option><option value="Offline">Offline</option><option value="Maintenance">Maintenance</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddPointModal(false)}>Cancel</Button>
          <Button variant="success" onClick={handleSavePoint}>{isEditingPoint ? 'Save Changes' : 'Add Point'}</Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default Station
