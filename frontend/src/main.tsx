import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { BrowserRouter } from 'react-router-dom'

const rootElement = document.getElementById('root') as HTMLElement

createRoot(rootElement).render(
  <React.StrictMode>
    {/* FIX: ลบ basename="/ev-charger/" ออก — ทำให้ route ทั้งหมดพัง */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
