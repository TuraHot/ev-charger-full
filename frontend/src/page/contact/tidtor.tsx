import React, { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
import './tidtor.css'
import api from '../../api/axios'
import { Alert } from '../../utils/Alert'

import Navbar from '../../components/Navbar'

function TidtorScreen() {
  const navigate = useNavigate()
  const [topic, setTopic] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const topics = ['ปัญหาการชาร์จ', 'ปัญหาการชำระเงิน', 'ปัญหาการสมัครสมาชิก', 'ข้อเสนอแนะ', 'อื่นๆ']

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!topic) { Alert.showError('ข้อผิดพลาด', 'กรุณาเลือกหัวข้อ'); return }
    setLoading(true)
    try {
      await api.post('/contact', { topic, message })
      await Alert.showSuccess('สำเร็จ', 'ส่งข้อความสำเร็จ! เราจะติดต่อกลับโดยเร็ว')
      setTopic('')
      setMessage('')
    } catch {
      Alert.showError('ข้อผิดพลาด', 'ไม่สามารถส่งข้อความได้ กรุณาลองใหม่')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="tidtor-container">
      <Navbar header="ติดต่อเรา" type="back" />

      <div className="contact-info">
        <div className="contact-item"><span className="contact-icon">📞</span><span>02-XXX-XXXX</span></div>
        <div className="contact-item"><span className="contact-icon">✉️</span><span>support@evcharger.com</span></div>
      </div>

      {/* <form className="tidtor-form" onSubmit={handleSubmit}>
        <div className="field-group">
          <label className="field-label">หัวข้อ</label>
          <select className="field-select" value={topic} onChange={(e) => setTopic(e.target.value)} required>
            <option value="">-- เลือกหัวข้อ --</option>
            {topics.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="field-group">
          <label className="field-label">รายละเอียด</label>
          <textarea
            className="field-textarea"
            rows={5}
            placeholder="อธิบายปัญหาหรือข้อเสนอแนะของคุณ..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'กำลังส่ง...' : 'ส่งข้อความ'}
        </button>
      </form> */}
    </div>
  )
}

export default TidtorScreen
