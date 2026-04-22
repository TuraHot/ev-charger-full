import React, { useState, FormEvent, ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiCreditCard } from 'react-icons/fi'
import './shumra.css'
import api from '../../api/axios'
import { CreditCardData } from '../../types'
import { Alert } from '../../utils/Alert'

import Navbar from '../../components/Navbar'

function AddCreditCardScreen() {
  const navigate = useNavigate()
  const [card, setCard] = useState<CreditCardData>({ number: '', name: '', expiry: '', cvv: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    let { id, value } = e.target
    if (id === 'number') value = value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
    if (id === 'expiry') {
      value = value.replace(/\D/g, '').slice(0, 4)
      if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2)
    }
    if (id === 'cvv') value = value.replace(/\D/g, '').slice(0, 3)
    setCard({ ...card, [id]: value })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/payment/card', { ...card, number: card.number.replace(/\s/g, '') })
      await Alert.showSuccess('สำเร็จ', 'เพิ่มบัตรเครดิตสำเร็จ!')
      navigate(-1)
    } catch {
      Alert.showError('ข้อผิดพลาด', 'ไม่สามารถเพิ่มบัตรได้ กรุณาตรวจสอบข้อมูล')
    } finally {
      setLoading(false)
    }
  }

  const last4 = card.number.replace(/\s/g, '').slice(-4) || '****'
  const displayNumber = card.number || '**** **** **** ****'

  return (
    <div className="shumra-container">
      <Navbar header="เพิ่มบัตรเครดิต" type="back" />

      <div className="card-preview">
        <div className="card-chip"></div>
        <div className="card-number">{displayNumber}</div>
        <div className="card-bottom">
          <div><div className="card-label">ชื่อผู้ถือบัตร</div><div className="card-value">{card.name || 'YOUR NAME'}</div></div>
          <div><div className="card-label">หมดอายุ</div><div className="card-value">{card.expiry || 'MM/YY'}</div></div>
        </div>
        <FiCreditCard className="card-brand-icon" size={32} />
      </div>

      <form className="shumra-form" onSubmit={handleSubmit}>
        {[
          { id: 'number', label: 'หมายเลขบัตร', placeholder: 'XXXX XXXX XXXX XXXX' },
          { id: 'name', label: 'ชื่อผู้ถือบัตร', placeholder: 'ชื่อตามบัตร (ภาษาอังกฤษ)' },
        ].map(({ id, label, placeholder }) => (
          <div className="field-group" key={id}>
            <label className="field-label">{label}</label>
            <input id={id} type="text" className="field-input" placeholder={placeholder} value={card[id as keyof CreditCardData]} onChange={handleChange} required />
          </div>
        ))}

        <div className="row-fields">
          <div className="field-group">
            <label className="field-label">วันหมดอายุ</label>
            <input id="expiry" type="text" className="field-input" placeholder="MM/YY" value={card.expiry} onChange={handleChange} required />
          </div>
          <div className="field-group">
            <label className="field-label">CVV</label>
            <input id="cvv" type="password" className="field-input" placeholder="***" value={card.cvv} onChange={handleChange} required />
          </div>
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'กำลังบันทึก...' : 'เพิ่มบัตรเครดิต'}
        </button>
      </form>
    </div>
  )
}

export default AddCreditCardScreen
