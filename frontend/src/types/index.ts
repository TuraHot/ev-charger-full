// ─── Auth ───────────────────────────────────────────────────────────────────
export interface User {
  userId?: string
  userEmail?: string
  identifier?: string
  role?: string
}

// ─── Vehicle ─────────────────────────────────────────────────────────────────
export interface Vehicle {
  vehicleId: number
  licensePlate: string
  model: string
  chargerType: string
}

// ─── Admin User ──────────────────────────────────────────────────────────────
export interface AdminUser {
  userId: number
  userName: string
  firstname?: string
  lastname?: string
  userEmail: string
  userPhoneNO: string
  vehicles: Vehicle[]
}

// ─── Charging Point ──────────────────────────────────────────────────────────
export interface ChargingPoint {
  pointId: number
  connectorType: string
  powerRating: string
  price: number | string
  status: string
}

// ─── Station ─────────────────────────────────────────────────────────────────
export interface Station {
  stationId: number
  stationName: string
  stationAddress: string
  latitude: string
  longitude: string
  openTime: string
  closeTime: string
  points: ChargingPoint[]
}

// ─── Transaction ─────────────────────────────────────────────────────────────
export interface Transaction {
  id?: number | string
  transactionId?: string
  stationName?: string
  pointId?: number
  userId?: string
  user?: string
  time?: string
  transactionDate?: string
  paymentMethod?: string
  amount: number | string
  status: string
  sessionId?: string
}

// ─── Dashboard Stat ──────────────────────────────────────────────────────────
export interface DashboardStat {
  title: string
  value: string
  icon: string
  color: string
}

// ─── Car (User App) ──────────────────────────────────────────────────────────
export interface CarModel {
  Id: number
  Name: string
  Type: string
  src: string
}

export interface OwnedCar {
  Id: number
  Name: string
  Type: string
  licensePlate: string
  Province: string
}

// ─── Credit Card ─────────────────────────────────────────────────────────────
export interface CreditCardData {
  number: string
  name: string
  expiry: string
  cvv: string
}

// ─── Profile ─────────────────────────────────────────────────────────────────
export interface ProfileData {
  firstName: string
  lastName: string
  email: string
  phone: string
}
