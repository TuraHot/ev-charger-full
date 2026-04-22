# EV Charger — Merged Project

โปรเจคนี้รวม `backend` (Node.js/Express) และ `frontend` (React/Vite/TypeScript) เข้าด้วยกัน

## โครงสร้าง

```
ev-charger/
├── backend/          ← Express API Server
│   ├── src/
│   │   ├── app.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routers/
│   ├── config/db.js
│   ├── databases/
│   ├── .env
│   └── package.json
└── frontend/         ← React + Vite
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── api/axios.ts      ← baseURL: http://localhost:5000
    │   ├── components/admin/
    │   ├── page/             ← User pages
    │   ├── pages/            ← Admin pages
    │   ├── types/
    │   └── utils/
    ├── index.html
    └── package.json
```

## วิธีรัน

### 1. ตั้งค่า Database
```bash
cd backend/databases
docker-compose up -d
```

### 2. รัน Backend
```bash
cd backend
npm install
npm start
# Server จะรันที่ http://localhost:5000
```

### 3. รัน Frontend
```bash
cd frontend
npm install
npm run dev
# App จะรันที่ http://localhost:5173
```

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /users/register | - | สมัครสมาชิก |
| POST | /users/login | - | เข้าสู่ระบบ |
| GET | /users/profile | ✓ | ดูโปรไฟล์ |
| PUT | /users/profile | ✓ | แก้ไขโปรไฟล์ |
| PUT | /users/change-password | ✓ | เปลี่ยนรหัสผ่าน |
| POST | /vehicles/add | ✓ | เพิ่มรถ |
| GET | /vehicles/my | ✓ | ดูรถของฉัน |
| DELETE | /vehicles/:id | ✓ | ลบรถ |
| GET | /stations | - | ดูสถานีชาร์จทั้งหมด |
| GET | /stations/:id/points | - | ดูหัวชาร์จในสถานี |
| POST | /transactions/pay | - | ชำระเงิน |
| GET | /transactions/history | - | ประวัติธุรกรรม |
| GET | /admin/... | Admin | จัดการระบบ |