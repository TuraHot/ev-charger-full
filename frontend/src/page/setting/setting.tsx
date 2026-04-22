import React from 'react'
import { useNavigate } from 'react-router-dom'
import { FiUser, FiLock, FiCreditCard, FiMessageSquare, FiLogOut, FiChevronRight } from 'react-icons/fi'
import { MdDirectionsCar } from 'react-icons/md'
import './setting.css'
import { useAuth } from '../../utils/AuthContext'

interface SettingItem {
  icon: React.ReactNode
  label: string
  path?: string
  action?: () => void
  color?: string
}

import Navbar from '../../components/Navbar'

function SettingsScreen() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const settingItems: SettingItem[] = [
    { icon: <FiUser />, label: 'โปรไฟล์', path: '/Profile' },
    { icon: <MdDirectionsCar />, label: 'รถของฉัน', path: '/mygarage' },
    { icon: <FiLock />, label: 'เปลี่ยนรหัสผ่าน', path: '/change-password' },
    // { icon: <FiCreditCard />, label: 'เพิ่มบัตรเครดิต', path: '/add-card' },
    { icon: <FiMessageSquare />, label: 'ติดต่อเรา', path: '/contact' },
  ]

  return (
    <div className="settings-container">
      <Navbar header="การตั้งค่า" type="menu" />

      <div className="settings-avatar">
        <div className="avatar-circle">
          <FiUser size={40} color="#fff" />
        </div>
        <p className="avatar-name">ผู้ใช้งาน</p>
      </div>

      <div className="settings-list">
        {settingItems.map(({ icon, label, path, action }) => (
          <button
            key={label}
            className="settings-item"
            onClick={action ?? (() => path && navigate(path))}
          >
            <span className="item-icon">{icon}</span>
            <span className="item-label">{label}</span>
            <FiChevronRight className="item-arrow" />
          </button>
        ))}

        <button className="settings-item logout-item" onClick={handleLogout}>
          <span className="item-icon" style={{ color: '#e53e3e' }}><FiLogOut /></span>
          <span className="item-label" style={{ color: '#e53e3e' }}>ออกจากระบบ</span>
          <FiChevronRight className="item-arrow" style={{ color: '#e53e3e' }} />
        </button>
      </div>
    </div>
  )
}

export default SettingsScreen
