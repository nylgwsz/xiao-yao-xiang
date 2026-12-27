export type MedicineCategory = '感冒' | '外伤' | '慢性病' | '其他'

export interface Cabinet {
  objectId: string
  code: string
  name: string
}

export interface Medicine {
  objectId: string
  cabinetId: string
  name: string
  spec: string
  quantity: number
  unit: string
  expiryDate: string
  category: MedicineCategory
  location: string
  note: string
  updatedAt?: string
}

export type MedicineInput = Omit<Medicine, 'objectId' | 'updatedAt'>

export type AppView = 'join' | 'list' | 'form' | 'settings'

export const MEDICINE_CATEGORIES: MedicineCategory[] = ['感冒', '外伤', '慢性病', '其他']
export const MEDICINE_UNITS = ['盒', '瓶', '片', '袋', '支', '其他']

export const STORAGE_KEY = 'xiao-yao-xiang-cabinet'
export const EXPIRY_WARN_DAYS = 30
