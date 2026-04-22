import { useState, useEffect } from 'react'
import { Modal, Button, Form } from 'react-bootstrap'
import { AdminUser } from '../../types'
import { Alert } from '../../utils/Alert'
import api from '../../api/axios'

const emptyUser: AdminUser = { userId: 0, userName: '', userEmail: '', userPhoneNO: '', vehicles: [] }

const User = () => {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [showVehicleModal, setShowVehicleModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [showUserModal, setShowUserModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentUser, setCurrentUser] = useState<AdminUser>(emptyUser)

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users')
      setUsers(res.data.users || [])
    } catch (err) {
      console.error('Error fetching users:', err)
      Alert.showError('ข้อผิดพลาด', 'Failed to fetch users')
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleViewVehicles = async (user: AdminUser) => { 
    setSelectedUser(user)
    setShowVehicleModal(true)
    try {
      const res = await api.get(`/admin/users/${user.userId}/vehicles`)
      setSelectedUser({ ...user, vehicles: res.data.vehicles || [] })
    } catch {
      
    }
  }

  const handleShowAdd = () => { setIsEditing(false); setCurrentUser(emptyUser); setShowUserModal(true) }
  const handleShowEdit = (user: AdminUser) => { setIsEditing(true); setCurrentUser(user); setShowUserModal(true) }

  const handleSaveUser = async () => {
    try {
      if (isEditing) {
        await api.put(`/admin/users/${currentUser.userId}`, currentUser)
        setUsers(users.map((u) => (u.userId === currentUser.userId ? currentUser : u)))
        Alert.toastSuccess('อัปเดตผู้ใช้สำเร็จ')
      } else {
        // Since we don't have POST /admin/users, maybe just alert not implemented or use existing register logic
        // For now, assume it's view/edit only since register is public. If they want to add admin-side, they'll need that endpoint.
        Alert.showError('ไม่รองรับ', 'กรุณาให้ผู้ใช้สมัครสมาชิกผ่านหน้าระบบปกติ')
      }
      setShowUserModal(false)
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to save user')
    }
  }

  const handleDeleteUser = async (id: number) => {
    const result = await Alert.showConfirm('ลบผู้ใช้', 'ต้องการลบผู้ใช้นี้หรือไม่?')
    if (!result.isConfirmed) return
    try {
      await api.delete(`/admin/users/${id}`)
      setUsers(users.filter((u) => u.userId !== id))
      Alert.toastSuccess('ลบผู้ใช้สำเร็จ')
    } catch {
      Alert.showError('ข้อผิดพลาด', 'Failed to delete user')
    }
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">จัดการผู้ใช้</h2>
        <button className="btn btn-primary" onClick={handleShowAdd}><i className="bi bi-person-plus-fill me-2"></i>เพิ่มผู้ใช้ใหม่</button>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3"><h5 className="mb-0 fw-bold">ผู้ใช้ทั้งหมด</h5></div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr><th className="ps-4">ID</th><th>ชื่อ</th><th>นามสกุล</th><th>อีเมล</th><th>เบอร์โทรศัพท์</th><th>ยานพาหนะ</th><th className="text-end pe-4"></th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.userId}>
                  <td className="ps-4 text-muted">#{u.userId}</td>
                  <td>{u.firstname}</td>
                  <td>{u.lastname}</td>
                  <td>{u.userEmail}</td>
                  <td>{u.userPhoneNO}</td>
                  <td><span className="badge bg-info text-dark">{u.vehicles?.length ?? 0} Car(s)</span></td>
                  <td className="text-end pe-4">
                    <button className="btn btn-sm btn-outline-info me-2" onClick={() => handleViewVehicles(u)}><i className="bi bi-car-front-fill"></i></button>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleShowEdit(u)}><i className="bi bi-pencil-square"></i></button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteUser(u.userId)}><i className="bi bi-trash"></i></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal show={showUserModal} onHide={() => setShowUserModal(false)}>
        <Modal.Header closeButton><Modal.Title>{isEditing ? 'Edit User' : 'Add New User'}</Modal.Title></Modal.Header>
        <Modal.Body>
          <Form>
            {[
              { label: 'ชื่อ', field: 'firstname' as const, placeholder: 'Ex. John' },
              { label: 'นามสกุล', field: 'lastname' as const, placeholder: 'Ex. Doe' },
              { label: 'อีเมล', field: 'userEmail' as const, placeholder: 'name@example.com' },
              { label: 'เบอร์โทรศัพท์', field: 'userPhoneNO' as const, placeholder: '08X-XXX-XXXX' },
            ].map(({ label, field, placeholder }) => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{label}</Form.Label>
                <Form.Control type="text" placeholder={placeholder} value={currentUser[field] as string} onChange={(e) => setCurrentUser({ ...currentUser, [field]: e.target.value })} />
              </Form.Group>
            ))}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUserModal(false)}>ยกเลิก</Button>
          <Button variant="primary" onClick={handleSaveUser}>{isEditing ? 'แก้ไขผู้ใช้' : 'บันทึกผู้ใช้'}</Button>
        </Modal.Footer>
      </Modal>

      <Modal show={showVehicleModal} onHide={() => setShowVehicleModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Vehicle List: <span className="text-primary">{selectedUser?.userName}</span></Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedUser?.vehicles?.length ? (
            <div className="table-responsive">
              <table className="table table-bordered">
                <thead className="table-light">
                  <tr><th>รุ่น</th><th>ป้ายทะเบียน</th><th>ประเภทหัวชาร์จ</th></tr>
                </thead>
                <tbody>
                  {selectedUser.vehicles.map((car) => (
                    <tr key={car.vehicleId}>
                      <td>{car.model}</td>
                      <td className="fw-bold">{car.licensePlate}</td>
                      <td><span className="badge bg-secondary">{car.chargerType}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-center text-muted my-3">ไม่พบยานพาหนะ</p>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowVehicleModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default User
