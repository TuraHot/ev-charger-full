import React, { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiLock } from 'react-icons/fi'
import './Pass.css'
import api from '../../api/axios'
import { Alert } from '../../utils/Alert'

import Navbar from '../../components/Navbar'

function ChangePasswordScreen() {
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) { setError('รหัสผ่านใหม่ไม่ตรงกัน'); return }
    if (newPassword.length < 4) { setError('รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'); return }
    setLoading(true)
    try {
      await api.put('/users/change-password', { currentPassword, newPassword })
      await Alert.showSuccess('สำเร็จ', 'เปลี่ยนรหัสผ่านสำเร็จ!')
      navigate(-1)
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setError(axiosErr.response?.data?.message ?? 'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pass-container">
      <Navbar header="เปลี่ยนรหัสผ่าน" type="back" />

      <div className="pass-icon-area">
        <FiLock size={60} color="#5cdf6e" />
      </div>

      <form className="pass-form" onSubmit={handleSubmit}>
        {[
          { label: 'รหัสผ่านปัจจุบัน', value: currentPassword, setter: setCurrentPassword },
          { label: 'รหัสผ่านใหม่', value: newPassword, setter: setNewPassword },
          { label: 'ยืนยันรหัสผ่านใหม่', value: confirmPassword, setter: setConfirmPassword },
        ].map(({ label, value, setter }) => (
          <div className="field-group" key={label}>
            <label className="field-label">{label}</label>
            <input
              type="password"
              className="field-input"
              value={value}
              onChange={(e) => setter(e.target.value)}
              required
              minLength={4}
            />
          </div>
        ))}

        {error && <p className="error-text" style={{ color: 'red', marginTop: '8px' }}>{error}</p>}

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'กำลังบันทึก...' : 'เปลี่ยนรหัสผ่าน'}
        </button>
      </form>
    </div>
  )
}

export default ChangePasswordScreen
