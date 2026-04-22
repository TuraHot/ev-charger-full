import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiMonitor, FiMapPin, FiCreditCard, FiUsers, FiZap } from 'react-icons/fi'
import { useAuth } from '../../utils/AuthContext'
import './AppNavBar.css'

const AppNavbar = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const isActive = (path: string): string => {
    if (path === '' && location.pathname === '/admin') return 'active'
    return location.pathname.includes(path) && path !== '' ? 'active' : ''
  }

  return (
    <aside className="admin-sidebar">
      <Link to="/admin" className="admin-brand">
        <FiZap className="admin-brand-icon" />
        <span className="admin-brand-text">Admin Panel</span>
      </Link>
      
      <ul className="admin-nav-list">
        <li>
          <Link to="/admin" className={`admin-nav-link ${isActive('')}`}>
            <FiMonitor className="admin-nav-icon" /> Dashboard
          </Link>
        </li>
        <li>
          <Link to="/admin/station" className={`admin-nav-link ${isActive('station')}`}>
            <FiMapPin className="admin-nav-icon" /> Station
          </Link>
        </li>
        <li>
          <Link to="/admin/sessions" className={`admin-nav-link ${isActive('sessions')}`}>
            <FiZap className="admin-nav-icon" /> Sessions
          </Link>
        </li>
        <li>
          <Link to="/admin/transactions" className={`admin-nav-link ${isActive('transactions')}`}>
            <FiCreditCard className="admin-nav-icon" /> Transactions
          </Link>
        </li>
        <li>
          <Link to="/admin/bookings" className={`admin-nav-link ${isActive('bookings')}`}>
            <FiMonitor className="admin-nav-icon" /> Bookings
          </Link>
        </li>
        <li>
          <Link to="/admin/user" className={`admin-nav-link ${isActive('user')}`}>
            <FiUsers className="admin-nav-icon" /> User
          </Link>
        </li>
      </ul>

      <div className="admin-user-section">
        <span className="admin-user-info">admin</span>
        <button className="admin-logout-btn" onClick={handleLogout}>Logout</button>
      </div>
    </aside>
  )
}

export default AppNavbar
