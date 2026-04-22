import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // FIX: ลบ base: '/ev-charger/' ออก — ทำให้ routing พังใน dev mode
  // หากต้อง deploy บน subdirectory ค่อยเปิดบรรทัดนี้
  // base: '/ev-charger/',
  server: {
    port: 5173,
  }
})
