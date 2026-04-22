import React from 'react'
import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.min.css'
import { Routes, Route, Navigate } from 'react-router-dom'

// --- Admin (main project) ---
import AdminLayout from './layouts/AdminLayout'
import DashboardPage from './pages/DashboardPage'
import StationPage from './pages/StationPage'
import TransactionsPage from './pages/TransactionsPage'
import SessionAdminPage from './pages/SessionAdminPage'
import BookingAdminPage from './pages/BookingAdminPage'
import AdminSettingPage from './pages/AdminSettingPage'
import UserPage from './pages/UserPage'

// --- User (new project) ---
import LoginScreen from './page/login/login'
import RegisterScreen from './page/login/register'
import Home from './page/home/Home'
import MyCarScreen from './page/car/mycar'
import CarmeScreen from './page/car/carme'
import CarNowScreen from './page/car/CarNow'
import Profile from './page/Profile/Profile'
import ChangePasswordScreen from './page/Passw/ChangePasswordScreen'
import TidtorScreen from './page/contact/tidtor'
import AddCreditCardScreen from './page/pay/shumra'
import SettingsScreen from './page/setting/setting'
import History from './page/History/History'
import Booking from './page/booking/Booking'
import SuccessBooking from './page/booking/SuccessBooking'
import Notification from './page/Notification/Notification'
import Map from './page/map/Map'
import QRCode from './page/qrCode/QRCode'
import PaymentQRPage from './page/pay/PaymentQRPage'

import { AuthProvider } from './utils/AuthContext'
import ProtectedRoute from './utils/ProtectedRoute'

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <Routes>
          {/* ---- Public Routes ---- */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/register" element={<RegisterScreen />} />

          {/* ---- User Protected Routes ---- */}
          
          <Route path="/setting" element={<ProtectedRoute><SettingsScreen /></ProtectedRoute>} />
          <Route path="/Profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/mycar" element={<ProtectedRoute><MyCarScreen /></ProtectedRoute>} />
          <Route path="/carme/:carId" element={<ProtectedRoute><CarmeScreen /></ProtectedRoute>} />
          <Route path="/mygarage" element={<ProtectedRoute><CarNowScreen /></ProtectedRoute>} />
          <Route path="/change-password" element={<ProtectedRoute><ChangePasswordScreen /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><TidtorScreen /></ProtectedRoute>} />
          <Route path="/add-card" element={<ProtectedRoute><AddCreditCardScreen /></ProtectedRoute>} />
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
          <Route path="/booking" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
          <Route path="/success-booking" element={<ProtectedRoute><SuccessBooking /></ProtectedRoute>} />
          <Route path="/notification" element={<ProtectedRoute><Notification /></ProtectedRoute>} />
          <Route path="/map" element={<ProtectedRoute><Map /></ProtectedRoute>} />
          <Route path="/qr-code" element={<ProtectedRoute><QRCode /></ProtectedRoute>} />
          <Route path="/payment/qr" element={<ProtectedRoute><PaymentQRPage /></ProtectedRoute>} />

          {/* ---- Admin Routes ---- */}
          <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
            <Route index element={<DashboardPage />} />
            <Route path="station" element={<StationPage />} />
            <Route path="sessions" element={<SessionAdminPage />} />
            <Route path="transactions" element={<TransactionsPage />} />
            <Route path="bookings" element={<BookingAdminPage />} />
            <Route path="user" element={<UserPage />} />
            <Route path="setting" element={<AdminSettingPage />} />
          </Route>

          {/* ---- 404 ---- */}
          <Route path="*" element={<h1 style={{ textAlign: 'center' }}>404 - ไม่พบหน้า</h1>} />
        </Routes>
      </AuthProvider>
    </div>
  )
}

export default App
