export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      clubs: {
        Row: {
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
        Insert: {
          id?: string
          name: string
          address: string
          phone: string
          email: string
          hourly_rate: number
          currency?: string
          timezone?: string
          tables_count: number
          opening_time: string
          closing_time: string
          logo_url?: string | null
          primary_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          address?: string
          phone?: string
          email?: string
          hourly_rate?: number
          currency?: string
          timezone?: string
          tables_count?: number
          opening_time?: string
          closing_time?: string
          logo_url?: string | null
          primary_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      tables: {
        Row: {
          id: string
          club_id: string
          number: number
          name: string | null
          type: "snooker" | "pool" | "billiards"
          status: "free" | "occupied" | "reserved" | "maintenance"
          hourly_rate: number | null
          current_session_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          club_id: string
          number: number
          name?: string | null
          type?: "snooker" | "pool" | "billiards"
          status?: "free" | "occupied" | "reserved" | "maintenance"
          hourly_rate?: number | null
          current_session_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          number?: number
          name?: string | null
          type?: "snooker" | "pool" | "billiards"
          status?: "free" | "occupied" | "reserved" | "maintenance"
          hourly_rate?: number | null
          current_session_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tables_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          }
        ]
      }
      menu_items: {
        Row: {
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
        Insert: {
          id?: string
          club_id: string
          name: string
          description?: string | null
          price: number
          category?: "snacks" | "beverages" | "food" | "other"
          is_available?: boolean
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          name?: string
          description?: string | null
          price?: number
          category?: "snacks" | "beverages" | "food" | "other"
          is_available?: boolean
          image_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          }
        ]
      }
      sessions: {
        Row: {
          id: string
          club_id: string
          table_id: string
          session_number: string
          status: "active" | "paused" | "completed" | "cancelled"
          started_at: string
          paused_at: string | null
          resumed_at: string | null
          ended_at: string | null
          duration_minutes: number
          hourly_rate: number
          table_charge: number
          snack_charge: number
          total_charge: number
          payment_method: "cash" | "upi" | "card" | "wallet" | null
          payment_status: "pending" | "partial" | "paid" | "refunded"
          notes: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          club_id: string
          table_id: string
          session_number: string
          status?: "active" | "paused" | "completed" | "cancelled"
          started_at?: string
          paused_at?: string | null
          resumed_at?: string | null
          ended_at?: string | null
          duration_minutes?: number
          hourly_rate: number
          table_charge?: number
          snack_charge?: number
          total_charge?: number
          payment_method?: "cash" | "upi" | "card" | "wallet" | null
          payment_status?: "pending" | "partial" | "paid" | "refunded"
          notes?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          table_id?: string
          session_number?: string
          status?: "active" | "paused" | "completed" | "cancelled"
          started_at?: string
          paused_at?: string | null
          resumed_at?: string | null
          ended_at?: string | null
          duration_minutes?: number
          hourly_rate?: number
          table_charge?: number
          snack_charge?: number
          total_charge?: number
          payment_method?: "cash" | "upi" | "card" | "wallet" | null
          payment_status?: "pending" | "partial" | "paid" | "refunded"
          notes?: string | null
          created_by?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sessions_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sessions_table_id_fkey"
            columns: ["table_id"]
            isOneToOne: false
            referencedRelation: "tables"
            referencedColumns: ["id"]
          }
        ]
      }
      session_items: {
        Row: {
          id: string
          session_id: string
          menu_item_id: string
          quantity: number
          unit_price: number
          total_price: number
          added_at: string
          added_by: string
        }
        Insert: {
          id?: string
          session_id: string
          menu_item_id: string
          quantity: number
          unit_price: number
          total_price: number
          added_at?: string
          added_by: string
        }
        Update: {
          id?: string
          session_id?: string
          menu_item_id?: string
          quantity?: number
          unit_price?: number
          total_price?: number
          added_at?: string
          added_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "session_items_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "session_items_menu_item_id_fkey"
            columns: ["menu_item_id"]
            isOneToOne: false
            referencedRelation: "menu_items"
            referencedColumns: ["id"]
          }
        ]
      }
      bills: {
        Row: {
          id: string
          club_id: string
          session_id: string
          bill_number: string
          table_charge: number
          snack_charge: number
          discount: number
          tax: number
          total: number
          payment_method: "cash" | "upi" | "card" | "wallet"
          payment_status: "pending" | "partial" | "paid" | "refunded"
          paid_amount: number
          change_amount: number
          printed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          club_id: string
          session_id: string
          bill_number: string
          table_charge: number
          snack_charge: number
          discount?: number
          tax?: number
          total: number
          payment_method: "cash" | "upi" | "card" | "wallet"
          payment_status?: "pending" | "partial" | "paid" | "refunded"
          paid_amount?: number
          change_amount?: number
          printed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          session_id?: string
          bill_number?: string
          table_charge?: number
          snack_charge?: number
          discount?: number
          tax?: number
          total?: number
          payment_method?: "cash" | "upi" | "card" | "wallet"
          payment_status?: "pending" | "partial" | "paid" | "refunded"
          paid_amount?: number
          change_amount?: number
          printed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bills_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bills_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "sessions"
            referencedColumns: ["id"]
          }
        ]
      }
      daily_reports: {
        Row: {
          id: string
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
          table_utilization: Json
          top_selling_items: Json
          generated_at: string
        }
        Insert: {
          id?: string
          date: string
          club_id: string
          total_sessions?: number
          total_table_revenue?: number
          total_snack_revenue?: number
          total_discount?: number
          total_tax?: number
          total_revenue?: number
          cash_revenue?: number
          upi_revenue?: number
          card_revenue?: number
          wallet_revenue?: number
          avg_session_duration?: number
          peak_hour?: string | null
          table_utilization?: Json
          top_selling_items?: Json
          generated_at?: string
        }
        Update: {
          id?: string
          date?: string
          club_id?: string
          total_sessions?: number
          total_table_revenue?: number
          total_snack_revenue?: number
          total_discount?: number
          total_tax?: number
          total_revenue?: number
          cash_revenue?: number
          upi_revenue?: number
          card_revenue?: number
          wallet_revenue?: number
          avg_session_duration?: number
          peak_hour?: string | null
          table_utilization?: Json
          top_selling_items?: Json
          generated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_reports_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          }
        ]
      }
      users: {
        Row: {
          id: string
          club_id: string
          email: string
          name: string
          role: "owner" | "admin" | "staff"
          avatar_url: string | null
          is_active: boolean
          last_login: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          club_id: string
          email: string
          name: string
          role?: "owner" | "admin" | "staff"
          avatar_url?: string | null
          is_active?: boolean
          last_login?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          club_id?: string
          email?: string
          name?: string
          role?: "owner" | "admin" | "staff"
          avatar_url?: string | null
          is_active?: boolean
          last_login?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          }
        ]
      }
      club_settings: {
        Row: {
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
        Insert: {
          club_id: string
          default_hourly_rate?: number
          fifteen_min_increment_rate?: number
          tax_percentage?: number
          currency?: string
          auto_print_bill?: boolean
          require_payment_on_close?: boolean
          session_timeout_minutes?: number
          enable_reservations?: boolean
          updated_at?: string
        }
        Update: {
          club_id?: string
          default_hourly_rate?: number
          fifteen_min_increment_rate?: number
          tax_percentage?: number
          currency?: string
          auto_print_bill?: boolean
          require_payment_on_close?: boolean
          session_timeout_minutes?: number
          enable_reservations?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "club_settings_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: true
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_dashboard_stats: {
        Args: { p_club_id: string }
        Returns: {
          free_tables: number
          occupied_tables: number
          reserved_tables: number
          maintenance_tables: number
          active_sessions: number
          today_revenue: number
          today_sessions: number
          avg_session_duration: number
        }[]
      }
      calculate_session_charge: {
        Args: { p_duration_minutes: number; p_hourly_rate: number }
        Returns: number
      }
      generate_daily_report: {
        Args: { p_club_id: string; p_date: string }
        Returns: Json
      }
      close_day: {
        Args: { p_club_id: string; p_date: string }
        Returns: boolean
      }
    }
    Enums: {
      table_status: "free" | "occupied" | "reserved" | "maintenance"
      session_status: "active" | "paused" | "completed" | "cancelled"
      payment_method: "cash" | "upi" | "card" | "wallet"
      payment_status: "pending" | "partial" | "paid" | "refunded"
      user_role: "owner" | "admin" | "staff"
      menu_category: "snacks" | "beverages" | "food" | "other"
      table_type: "snooker" | "pool" | "billiards"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}