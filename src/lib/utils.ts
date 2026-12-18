import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
}

export function calculateBill(
  durationMinutes: number,
  hourlyRate: number,
  snackTotal: number = 0
): { tableCharge: number; snackCharge: number; total: number; breakdown: string } {
  // First hour full rate, then 15-min increments
  let tableCharge = 0
  if (durationMinutes <= 60) {
    tableCharge = hourlyRate
  } else {
    tableCharge = hourlyRate
    const extraMinutes = durationMinutes - 60
    const fifteenMinBlocks = Math.ceil(extraMinutes / 15)
    tableCharge += fifteenMinBlocks * (hourlyRate / 4)
  }
  
  const total = tableCharge + snackTotal
  const breakdown = `Table: ${formatCurrency(tableCharge)} (${formatDuration(durationMinutes)}) + Snacks: ${formatCurrency(snackTotal)} = ${formatCurrency(total)}`
  
  return { tableCharge, snackCharge: snackTotal, total, breakdown }
}

export function getCurrentISTTime(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }))
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
}

export function generateSessionId(): string {
  return `SES-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
}

export function generateBillId(): string {
  return `BILL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`
}