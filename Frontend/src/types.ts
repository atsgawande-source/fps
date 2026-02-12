export interface User {
  id: number
  username: string
  email: string
  full_name: string
  role: 'admin' | 'staff' | 'user'
  wallet_balance: number
  is_active: boolean
  created_at: string
}

export interface ServiceRequest {
  id: number
  user_id: number
  assigned_to_id: number | null
  service_name: string
  description: string
  amount: number
  status: 'pending' | 'accepted' | 'completed' | 'rejected'
  data: string | null
  google_sheet_url: string | null
  created_at: string
  updated_at: string
  completed_at: string | null
}

export interface Transaction {
  id: number
  user_id: number
  service_request_id: number | null
  amount: number
  transaction_type: 'debit' | 'credit'
  description: string
  created_at: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface CreateUser {
  username: string
  email: string
  full_name: string
  role: 'admin' | 'staff' | 'user'
  password: string
}

export interface CreateServiceRequest {
  service_name: string
  description: string
  amount: number
}

export interface UpdateServiceRequest {
  status?: 'pending' | 'accepted' | 'completed' | 'rejected'
  data?: string
  google_sheet_url?: string
}