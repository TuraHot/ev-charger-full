import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { TypeClassCar } from '../../data/Car'
import api from '../../api/axios'
import { CarModel } from '../../types'
import Navbar from '../../components/Navbar'
import { Alert } from '../../utils/Alert'
import './carme.css'

interface CarForm {
  licensePlate: string
  province: string
}

function CarmeScreen() {
  const navigate = useNavigate()
  const { carId } = useParams<{ carId: string }>()
  const [car, setCar] = useState<CarModel | null>(null)
  const [form, setForm] = useState<CarForm>({ licensePlate: '', province: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const allCars = TypeClassCar()
    const found = allCars.find((c) => c.Id === Number(carId))
    if (found) setCar(found)
  }, [carId])

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.id]: e.target.value })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (!car) return
    setLoading(true)
    try {
      await api.post('/vehicles/add', {
        model: car.Name,
        chargerType: car.Type,
        licensePlate: form.licensePlate,
        province: form.province,
      })
      await Alert.showSuccess('สำเร็จ', 'เพิ่มรถสำเร็จ!')
      navigate('/mygarage')
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } }
      setError(axiosErr.response?.data?.message ?? 'เกิดข้อผิดพลาดในการเพิ่มรถ')
    } finally {
      setLoading(false)
    }
  }

  if (!car) return (
    <div className="carme-container">
      <Navbar header="กรอกข้อมูลรถ" type="back" />
      <div className="carme-main status-message">ไม่พบข้อมูลรถ</div>
    </div>
  )

  return (
    <div className="carme-container">
      <Navbar header="กรอกข้อมูลรถ" type="back" />

      <main className="carme-main">
        <section className="car-hero-section">
          <img src={car.src} alt={car.Name} className="car-hero-image" />
          <h3 className="car-hero-name">{car.Name}</h3>
          <p className="car-hero-type">หัวชาร์จ: {car.Type}</p>
        </section>

        <form onSubmit={handleSubmit} className="carme-form">
          <div className="form-field">
            <label htmlFor="licensePlate" className="form-label">
              ป้ายทะเบียน
            </label>
            <input
              id="licensePlate"
              type="text"
              placeholder="เช่น กข1234"
              className="form-input"
              value={form.licensePlate}
              onChange={handleChange}
              required
            />
            <input
              id="province"
              type="text"
              placeholder="เช่น กรุงเทพมหานคร"
              className="form-input"
              value={form.province}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button
            type="submit"
            className="submit-car-btn"
            disabled={loading}
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึกข้อมูลรถ'}
          </button>
        </form>
      </main>
    </div>
  )
}

export default CarmeScreen
