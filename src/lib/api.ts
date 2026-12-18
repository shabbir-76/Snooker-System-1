import { supabase } from "./supabase"
import type { Club, Table, Session, SessionItem, MenuItem, Bill, DailyReport, User, ClubSettings, DashboardStats } from "./types"
import { generateSessionId, generateBillId, getCurrentISTTime, calculateBill } from "./utils"

export const api = {
  // Club operations
  getClub,
  createClub,
  updateClub,
  // Table operations
  getTables,
  createTable,
  updateTable,
  updateTableStatus,
  // Session operations
  getActiveSession,
  createSession,
  updateSession,
  endSession,
  pauseSession,
  resumeSession,
  // Session Items operations
  getSessionItems,
  addSessionItem,
  updateSessionItemQuantity,
  removeSessionItem,
  // Menu operations
  getMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  // Bill operations
  getBill,
  getBillsByDate,
  // Report operations
  getDailyReport,
  generateDailyReport,
  closeDay,
  getDashboardStats,
  // User operations
  getUsers,
  getClubSettings,
  updateClubSettings,
  // Realtime subscriptions
  subscribeToTables,
  subscribeToSessions,
  subscribeToSessionItems,
}

// Club operations
export async function getClub(clubId: string): Promise<Club | null> {
  const { data, error } = await supabase.from("clubs").select("*").eq("id", clubId).single()
  if (error) throw error
  return data
}

export async function createClub(club: Omit<Club, "id" | "created_at" | "updated_at">): Promise<Club> {
  const { data, error } = await supabase.from("clubs").insert(club).select().single()
  if (error) throw error
  return data
}

export async function updateClub(clubId: string, updates: Partial<Club>): Promise<Club> {
  const { data, error } = await supabase.from("clubs").update(updates).eq("id", clubId).select().single()
  if (error) throw error
  return data
}

// Table operations
export async function getTables(clubId: string): Promise<Table[]> {
  const { data, error } = await supabase.from("tables").select("*").eq("club_id", clubId).order("number")
  if (error) throw error
  return data || []
}

export async function createTable(table: Omit<Table, "id" | "created_at" | "updated_at">): Promise<Table> {
  const { data, error } = await supabase.from("tables").insert(table).select().single()
  if (error) throw error
  return data
}

export async function updateTable(tableId: string, updates: Partial<Table>): Promise<Table> {
  const { data, error } = await supabase.from("tables").update(updates).eq("id", tableId).select().single()
  if (error) throw error
  return data
}

export async function updateTableStatus(tableId: string, status: Table["status"], sessionId?: string): Promise<Table> {
  const updates: Partial<Table> = { status, current_session_id: sessionId || null }
  return updateTable(tableId, updates)
}

// Session operations
export async function getActiveSession(tableId: string): Promise<Session | null> {
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .eq("table_id", tableId)
    .in("status", ["active", "paused"])
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function createSession(
  clubId: string,
  tableId: string,
  hourlyRate: number,
  userId: string
): Promise<Session> {
  const now = getCurrentISTTime().toISOString()
  const sessionData = {
    club_id: clubId,
    table_id: tableId,
    session_number: generateSessionId(),
    status: "active" as const,
    started_at: now,
    duration_minutes: 0,
    hourly_rate: hourlyRate,
    table_charge: 0,
    snack_charge: 0,
    total_charge: 0,
    payment_status: "pending" as const,
    created_by: userId,
  }
  const { data, error } = await supabase.from("sessions").insert(sessionData).select().single()
  if (error) throw error
  return data
}

export async function updateSession(sessionId: string, updates: Partial<Session>): Promise<Session> {
  const { data, error } = await supabase.from("sessions").update(updates).eq("id", sessionId).select().single()
  if (error) throw error
  return data
}

export async function endSession(
  sessionId: string,
  paymentMethod: "cash" | "upi" | "card" | "wallet",
  paidAmount: number
): Promise<{ session: Session; bill: Bill }> {
  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .select("*")
    .eq("id", sessionId)
    .single()
  if (sessionError) throw sessionError

  const now = getCurrentISTTime()
  const startedAt = new Date(session.started_at)
  const durationMinutes = Math.round((now.getTime() - startedAt.getTime()) / 60000)

  const { tableCharge, snackCharge, total } = calculateBill(durationMinutes, session.hourly_rate, session.snack_charge)
  const changeAmount = Math.max(0, paidAmount - total)

  const sessionUpdates = {
    status: "completed" as const,
    ended_at: now.toISOString(),
    duration_minutes: durationMinutes,
    table_charge: tableCharge,
    total_charge: total,
    payment_method: paymentMethod,
    payment_status: paidAmount >= total ? ("paid" as const) : ("partial" as const),
  }

  const { data: updatedSession, error: updateError } = await supabase
    .from("sessions")
    .update(sessionUpdates)
    .eq("id", sessionId)
    .select()
    .single()
  if (updateError) throw updateError

  const billData = {
    club_id: session.club_id,
    session_id: sessionId,
    bill_number: generateBillId(),
    table_charge: tableCharge,
    snack_charge: snackCharge,
    discount: 0,
    tax: 0,
    total: total,
    payment_method: paymentMethod,
    payment_status: paidAmount >= total ? ("paid" as const) : ("partial" as const),
    paid_amount: paidAmount,
    change_amount: changeAmount,
  }

  const { data: bill, error: billError } = await supabase.from("bills").insert(billData).select().single()
  if (billError) throw billError

  await updateTableStatus(session.table_id, "free", undefined)

  return { session: updatedSession, bill }
}

export async function pauseSession(sessionId: string): Promise<Session> {
  const now = getCurrentISTTime().toISOString()
  return updateSession(sessionId, { status: "paused", paused_at: now })
}

export async function resumeSession(sessionId: string): Promise<Session> {
  const now = getCurrentISTTime().toISOString()
  return updateSession(sessionId, { status: "active", resumed_at: now })
}

// Session Items operations
export async function getSessionItems(sessionId: string): Promise<SessionItem[]> {
  const { data, error } = await supabase
    .from("session_items")
    .select("*, menu_items(*)")
    .eq("session_id", sessionId)
    .order("added_at")
  if (error) throw error
  return data || []
}

export async function addSessionItem(
  sessionId: string,
  menuItemId: string,
  quantity: number,
  unitPrice: number,
  userId: string
): Promise<SessionItem> {
  const itemData = {
    session_id: sessionId,
    menu_item_id: menuItemId,
    quantity,
    unit_price: unitPrice,
    total_price: unitPrice * quantity,
    added_by: userId,
  }
  const { data, error } = await supabase.from("session_items").insert(itemData).select().single()
  if (error) throw error

  // Update session snack charge
  const { data: session } = await supabase.from("sessions").select("snack_charge, table_charge").eq("id", sessionId).single()
  if (session) {
    const newSnackCharge = session.snack_charge + unitPrice * quantity
    await updateSession(sessionId, { snack_charge: newSnackCharge, total_charge: session.table_charge + newSnackCharge })
  }

  return data
}

export async function updateSessionItemQuantity(itemId: string, quantity: number): Promise<SessionItem> {
  const { data: item, error: fetchError } = await supabase.from("session_items").select("*").eq("id", itemId).single()
  if (fetchError) throw fetchError

  const newTotalPrice = item.unit_price * quantity
  const priceDiff = newTotalPrice - item.total_price

  const { data, error } = await supabase
    .from("session_items")
    .update({ quantity, total_price: newTotalPrice })
    .eq("id", itemId)
    .select()
    .single()
  if (error) throw error

  // Update session snack charge
  const { data: session } = await supabase.from("sessions").select("snack_charge, table_charge").eq("id", item.session_id).single()
  if (session) {
    const newSnackCharge = session.snack_charge + priceDiff
    await updateSession(item.session_id, { snack_charge: newSnackCharge, total_charge: session.table_charge + newSnackCharge })
  }

  return data
}

export async function removeSessionItem(itemId: string): Promise<void> {
  const { data: item, error: fetchError } = await supabase.from("session_items").select("*").eq("id", itemId).single()
  if (fetchError) throw fetchError

  const { error } = await supabase.from("session_items").delete().eq("id", itemId)
  if (error) throw error

  // Update session snack charge
  const { data: session } = await supabase.from("sessions").select("snack_charge, table_charge").eq("id", item.session_id).single()
  if (session) {
    const newSnackCharge = session.snack_charge - item.total_price
    await updateSession(item.session_id, { snack_charge: newSnackCharge, total_charge: session.table_charge + newSnackCharge })
  }
}

// Menu operations
export async function getMenuItems(clubId: string): Promise<MenuItem[]> {
  const { data, error } = await supabase.from("menu_items").select("*").eq("club_id", clubId).eq("is_available", true).order("category").order("name")
  if (error) throw error
  return data || []
}

export async function createMenuItem(item: Omit<MenuItem, "id" | "created_at" | "updated_at">): Promise<MenuItem> {
  const { data, error } = await supabase.from("menu_items").insert(item).select().single()
  if (error) throw error
  return data
}

export async function updateMenuItem(itemId: string, updates: Partial<MenuItem>): Promise<MenuItem> {
  const { data, error } = await supabase.from("menu_items").update(updates).eq("id", itemId).select().single()
  if (error) throw error
  return data
}

export async function deleteMenuItem(itemId: string): Promise<void> {
  const { error } = await supabase.from("menu_items").delete().eq("id", itemId)
  if (error) throw error
}

// Bill operations
export async function getBill(sessionId: string): Promise<Bill | null> {
  const { data, error } = await supabase.from("bills").select("*").eq("session_id", sessionId).maybeSingle()
  if (error) throw error
  return data
}

export async function getBillsByDate(clubId: string, date: string): Promise<Bill[]> {
  const startOfDay = `${date}T00:00:00.000Z`
  const endOfDay = `${date}T23:59:59.999Z`
  const { data, error } = await supabase
    .from("bills")
    .select("*")
    .eq("club_id", clubId)
    .gte("created_at", startOfDay)
    .lte("created_at", endOfDay)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data || []
}

// Report operations
export async function getDailyReport(clubId: string, date: string): Promise<DailyReport | null> {
  const { data, error } = await supabase.from("daily_reports").select("*").eq("club_id", clubId).eq("date", date).maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    ...data,
    table_utilization: data.table_utilization as Record<string, { sessions: number; duration: number; revenue: number }> | null,
    top_selling_items: data.top_selling_items as Array<{ item_id: string; name: string; quantity: number; revenue: number }> | null,
  }
}

export async function generateDailyReport(clubId: string, date: string): Promise<DailyReport> {
  const { data, error } = await supabase.rpc("generate_daily_report", { p_club_id: clubId, p_date: date })
  if (error) throw error
  return data as unknown as DailyReport
}

export async function closeDay(clubId: string, date: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("close_day", { p_club_id: clubId, p_date: date })
  if (error) throw error
  return data as boolean
}

export async function getDashboardStats(clubId: string): Promise<DashboardStats> {
  const { data, error } = await supabase.rpc("get_dashboard_stats", { p_club_id: clubId })
  if (error) throw error
  return data[0] as DashboardStats
}

// User operations
export async function getUsers(clubId: string): Promise<User[]> {
  const { data, error } = await supabase.from("users").select("*").eq("club_id", clubId).eq("is_active", true).order("role")
  if (error) throw error
  return data || []
}

export async function getClubSettings(clubId: string): Promise<ClubSettings | null> {
  const { data, error } = await supabase.from("club_settings").select("*").eq("club_id", clubId).maybeSingle()
  if (error) throw error
  return data
}

export async function updateClubSettings(clubId: string, settings: Partial<ClubSettings>): Promise<ClubSettings> {
  const { data, error } = await supabase.from("club_settings").upsert({ club_id: clubId, ...settings }).select().single()
  if (error) throw error
  return data
}

// Realtime subscriptions
export function subscribeToTables(clubId: string, callback: (payload: any) => void) {
  return supabase
    .channel(`tables:${clubId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "tables", filter: `club_id=eq.${clubId}` },
      callback
    )
    .subscribe()
}

export function subscribeToSessions(clubId: string, callback: (payload: any) => void) {
  return supabase
    .channel(`sessions:${clubId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "sessions", filter: `club_id=eq.${clubId}` },
      callback
    )
    .subscribe()
}

export function subscribeToSessionItems(sessionId: string, callback: (payload: any) => void) {
  return supabase
    .channel(`session_items:${sessionId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "session_items", filter: `session_id=eq.${sessionId}` },
      callback
    )
    .subscribe()
}