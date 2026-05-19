export type MeasureType = 'WATER' | 'GAS'

export interface User {
  name: string
  email: string
  customer_code: string
  token: string
}

export interface Measure {
  measure_uuid: string
  measure_datetime: string
  measure_type: MeasureType
  has_confirmed: boolean
  image_url: string
}

export interface ListResponse {
  customer_code: string
  measures: Measure[]
}

export interface UploadResponse {
  image_url: string
  measure_value: number
  measure_uuid: string
}

export interface APIError {
  error_code: string
  error_description: string
}

export interface AuthResponse {
  token: string
  expires_in: string
  customer_code: string
  name: string
}
