import { Outlet } from 'react-router-dom'
import AppNavbar from '../components/admin/AppNavBar'

const AdminLayout = () => {
  return (
    <div className="d-flex flex-grow-1 bg-light" style={{ minHeight: '100vh' }}>
      <AppNavbar />
      <Outlet />
    </div>
  )
}

export default AdminLayout
