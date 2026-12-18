export type TableStatus = "free" | "occupied" | "reserved" | "maintenance"
export type PaymentMethod = "cash" | "upi" | "card" | "wallet"
export type UserRole = "owner" | "admin" | "staff"
export type SessionStatus = "active" | "paused" | "completed" | "cancelled"

export interface Club {
  id: string
  name: string
  address: string
  phone: string
  email: string
  hourly_rate: number
  currency: string
  timezone: string
  tables_count: number
  opening_time: string
  closing_time: string
  logo_url: string | null
  primary_color: string | null
  created_at: string
  updated_at: string
}

export interface Table {
  id: string
  club_id: string
  number: number
  name: string | null
  type: "snooker" | "pool" | "billiards"
  status: TableStatus
  hourly_rate: number | null
  current_session_id: string | null
  created_at: string
  updated_at: string
}

export interface MenuItem {
  id: string
  club_id: string
  name: string
  description: string | null
  price: number
  category: "snacks" | "beverages" | "food" | "other"
  is_available: boolean
  image_url: string | null
  created_at: string
  updated_at: string
}

export interface Session {
  id: string
  club_id: string
  table_id: string
  session_number: string
  status: SessionStatus
  started_at: string
  paused_at: string | null
  resumed_at: string | null
  ended_at: string | null
  duration_minutes: number
  hourly_rate: number
  table_charge: number
  snack_charge: number
  total_charge: number
  payment_method: PaymentMethod | null
  payment_status: "pending" | "partial" | "paid" | "refunded"
  notes: string | null
  created_by: string
  created_at: string
  updated_at: string
}

export interface SessionItem {
  id: string
  session_id: string
  menu_item_id: string
  quantity: number
  unit_price: number
  total_price: number
  added_at: string
  added_by: string
}

export interface Bill {
  id: string
  club_id: string
  session_id: string
  bill_number: string
  table_charge: number
  snack_charge: number
  discount: number
  tax: number
  total: number
  payment_method: PaymentMethod
  payment_status: "pending" | "partial" | "paid" | "refunded"
  paid_amount: number
  change_amount: number
  printed_at: string | null
  created_at: string
  updated_at: string
}

export interface DailyReport {
  date: string
  club_id: string
  total_sessions: number
  total_table_revenue: number
  total_snack_revenue: number
  total_discount: number
  total_tax: number
  total_revenue: number
  cash_revenue: number
  upi_revenue: number
  card_revenue: number
  wallet_revenue: number
  avg_session_duration: number
  peak_hour: string | null
  table_utilization: Record<string, { sessions: number; duration: number; revenue: number }> | null
  top_selling_items: Array<{ item_id: string; name: string; quantity: number; revenue: number }> | null
  generated_at: string
}

export interface User {
  id: string
  club_id: string
  email: string
  name: string
  role: UserRole
  avatar_url: string | null
  is_active: boolean
  last_login: string | null
  created_at: string
  updated_at: string
}

export interface ClubSettings {
  club_id: string
  default_hourly_rate: number
  fifteen_min_increment_rate: number
  tax_percentage: number
  currency: string
  auto_print_bill: boolean
  require_payment_on_close: boolean
  session_timeout_minutes: number
  enable_reservations: boolean
  updated_at: string
}

export interface RealtimeTableUpdate {
  table_id: string
  status: TableStatus
  session_id?: string
  duration_minutes?: number
  current_bill?: number
}

export interface DashboardStats {
  free_tables: number
  occupied_tables: number
  reserved_tables: number
  maintenance_tables: number
  active_sessions: number
  today_revenue: number
  today_sessions: number
  avg_session_duration: number
}