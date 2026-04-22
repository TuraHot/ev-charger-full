import React, { useState, useMemo } from 'react'
import './mycar.css'
import { FiArrowLeft } from 'react-icons/fi'
import { TypeClassCar } from '../../data/Car'
import { useNavigate } from 'react-router-dom'
import { CarModel } from '../../types'

interface CarItemProps {
  car: CarModel
  onAddCar: (car: CarModel) => void
}

const CarItem = ({ car, onAddCar }: CarItemProps) => (
  <div className="car-item">
    <div className="image-placeholder">
      <img src={car.src} alt={car.Name} className="car-image" />
    </div>
    <div className="car-info-table">
      <div className="info-row name-row"><span className="info-label">ชื่อรถ</span><span className="info-value">{car.Name}</span></div>
      <div className="info-row type-row"><span className="info-label">รูปแบบหัวชาต</span><span className="info-value">{car.Type}</span></div>
    </div>
    <button className="add-car-button" onClick={() => onAddCar(car)}>กรอกข้อมูล</button>
  </div>
)

import Navbar from '../../components/Navbar'

function MyCarScreen() {
  const navigate = useNavigate()
  const allCars = TypeClassCar()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedChargerType, setSelectedChargerType] = useState('รูปแบบหัวชาตทั้งหมด')
  const chargerTypes = ['รูปแบบหัวชาตทั้งหมด', 'หัวชาต001', 'หัวชาต002', 'หัวชาต003']

  const handleAddCar = (car: CarModel) => navigate(`/carme/${car.Id}`)

  const filteredCars = useMemo(() => allCars.filter((car) => {
    const matchesSearch = car.Name.toLowerCase().includes(searchTerm.toLowerCase()) || car.Type.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = selectedChargerType === 'รูปแบบหัวชาตทั้งหมด' || car.Type === selectedChargerType
    return matchesSearch && matchesType
  }), [allCars, searchTerm, selectedChargerType])

  return (
    <div className="mycar-container">
      <Navbar header="เพิ่มยานพาหนะ" type="back" />
      <div className="search-filter-bar">
        <input type="text" placeholder="ค้นหารถ" className="search-input" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        <div className="filter-select-container">
          <select className="filter-select-box" value={selectedChargerType} onChange={(e) => setSelectedChargerType(e.target.value)}>
            {chargerTypes.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </div>
      </div>
      <div className="car-grid">
        {filteredCars.map((car) => <CarItem key={car.Id} car={car} onAddCar={handleAddCar} />)}
        {filteredCars.length === 0 && <p className="no-results-message">ไม่พบรถที่ตรงกับการค้นหา</p>}
      </div>
    </div>
  )
}

export default MyCarScreen
