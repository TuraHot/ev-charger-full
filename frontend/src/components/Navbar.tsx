import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiMenu, FiX, FiBell, FiHome, FiClock, FiUser, FiArrowLeft, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../utils/AuthContext'
import './Navbar.css'

interface NavbarProps {
  header?: string
  type?: 'back' | 'menu'
  rightIcon?: React.ReactNode
}

const Navbar: React.FC<NavbarProps> = ({ header, type = 'menu', rightIcon }) => {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const { logout } = useAuth()

  const toggleMenu = () => setIsOpen(!isOpen)
  const closeMenu = () => setIsOpen(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
    closeMenu()
  }

  const handleNav = (path: string) => {
    navigate(path)
    closeMenu()
  }

  return (
    <div className="navbar-wrapper">
      <div className="top-bar">
        <div className="nav-action-icon" onClick={type === 'back' ? () => navigate(-1) : toggleMenu}>
          {type === 'back' ? (
            <FiArrowLeft size={28} className="icon-glow" />
          ) : isOpen ? (
            <FiX size={28} className="icon-glow" />
          ) : (
            <FiMenu size={28} className="icon-glow" />
          )}
        </div>

        {header && <h2 className="navbar-header">{header}</h2>}

        <div className="nav-notification">
          {rightIcon ? (
            rightIcon
          ) : (
            <div className="bell-container" onClick={() => navigate('/notification')}>
              <FiBell size={26} className="icon-glow" />
              <span className="nav-badge"></span>
            </div>
          )}
        </div>
      </div>

      <div className={`menu-dropdown flex-column ${isOpen ? 'open' : ''}`}>
        <div className="nav-dropdown-item" onClick={() => handleNav('/home')}>
          <FiHome className="dropdown-icon" />
          <span className="dropdown-text">หน้าหลัก</span>
        </div>
        <div className="nav-dropdown-item" onClick={() => handleNav('/history')}>
          <FiClock className="dropdown-icon" />
          <span className="dropdown-text">ประวัติการใช้งาน</span>
        </div>
        <div className="nav-dropdown-item" onClick={() => handleNav('/setting')}>
          <FiUser className="dropdown-icon" />
          <span className="dropdown-text">การตั้งค่า</span>
        </div>
        <div className="nav-dropdown-item logout-nav-item" onClick={handleLogout}>
          <FiLogOut className="dropdown-icon text-danger" />
          <span className="dropdown-text text-danger">ออกจากระบบ</span>
        </div>
      </div>

      {isOpen && <div className="menu-backdrop" onClick={closeMenu}></div>}
    </div>
  )
}

export default Navbar
