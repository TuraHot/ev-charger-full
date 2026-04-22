import { CarModel } from '../types'

const ClassCar: CarModel[] = [
  { Id: 1, Name: 'รถ001', Type: 'หัวชาต001', src: 'https://www.roojai.com/wp-content/uploads/2025/01/popular-small-ev-car-2024-1.jpg' },
  { Id: 2, Name: 'รถ002', Type: 'หัวชาต002', src: 'https://static.thairath.co.th/media/B6FtNKtgSqRqbnNsbKGs375v2lFTrI3vKT0cxkhDCmCtH5Jn7elJS0axz0xMWeoqcqfI9.jpg' },
  { Id: 3, Name: 'รถ003', Type: 'หัวชาต003', src: 'https://www.roojai.com/wp-content/uploads/2025/01/popular-small-ev-car-2024-4.jpg' },
  { Id: 4, Name: 'รถ004', Type: 'หัวชาต001', src: 'https://www.tiscoinsure.com/wp-content/uploads/Deepal-S07-1-1.webp' },
  { Id: 5, Name: 'รถ005', Type: 'หัวชาต002', src: 'https://www.laminafilms.com/upfiles/article/2023/July/2023-07-12-EV-Car/BYD-Dolphin.webp' },
  { Id: 6, Name: 'รถ006', Type: 'หัวชาต003', src: 'https://www.tidlor.com/tidlor/media/atc/ev-car-brand-in-thailand/inner01-ev-car-brand-in-thailand.webp' },
]

export function TypeClassCar(): CarModel[] {
  return ClassCar
}
