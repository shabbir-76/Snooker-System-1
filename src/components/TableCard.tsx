"use client"

import { useState } from "react"
import { Play, Pause, Square, Utensils, Clock, DollarSign, AlertTriangle } from "lucide-react"
import { formatCurrency, formatDuration, calculateBill } from "@/lib/utils"
import type { Table, Session } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useSessionStore, useTableStore, useUIStore, useClubStore } from "@/lib/stores"
import { cn } from "@/lib/utils"

interface TableCardProps {
  table: Table
  session?: Session | null
  onStartSession: (table: Table) => void
  onViewSession: (table: Table, session: Session) => void
  onAddSnacks: (table: Table, session: Session) => void
  onEndSession: (table: Table, session: Session) => void
}

export function TableCard({
  table,
  session,
  onStartSession,
  onViewSession,
  onAddSnacks,
  onEndSession,
}: TableCardProps) {
  const [hovered, setHovered] = useState(false)
  const { currentSession, sessionItems, updateSession } = useSessionStore()
  const { club } = useClubStore()
  const accentColor = club?.primary_color || "#2563eb"

  const getStatusConfig = () => {
    switch (table.status) {
      case "free":
        return { label: "Free", variant: "success" as const, icon: Square, color: "text-green-600" }
      case "occupied":
        return { label: "Occupied", variant: "destructive" as const, icon: AlertTriangle, color: "text-red-600" }
      case "reserved":
        return { label: "Reserved", variant: "warning" as const, icon: Clock, color: "text-yellow-600" }
      case "maintenance":
        return { label: "Maintenance", variant: "secondary" as const, icon: AlertTriangle, color: "text-gray-600" }
    }
  }

  const statusConfig = getStatusConfig()
  const StatusIcon = statusConfig.icon

  if (!session) {
    return (
      <Card
        className={cn(
          "relative transition-all duration-200 hover:shadow-lg cursor-pointer",
          table.status === "free" ? "border-2 border-green-300 dark:border-green-700" : "opacity-60"
        )}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => table.status === "free" && onStartSession(table)}
      >
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">Table {table.number}</span>
              {table.name && <span className="text-sm text-muted-foreground">{table.name}</span>}
            </div>
            <Badge variant={statusConfig.variant} className="text-xs">
              <StatusIcon className="mr-1 h-3 w-3" />
              {statusConfig.label}
            </Badge>
          </div>

          {table.type !== "snooker" && (
            <div className="text-xs text-muted-foreground mb-2 capitalize">{table.type}</div>
          )}

          {table.status === "free" && (
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground mb-2">Hourly Rate</p>
              <p className="text-2xl font-bold" style={{ color: accentColor }}>
                {formatCurrency(table.hourly_rate || 0)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Click to start session</p>
            </div>
          )}

          {table.status === "maintenance" && (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">Under maintenance</p>
            </div>
          )}

          {hovered && table.status === "free" && (
            <div className="absolute inset-0 bg-green-500/10 rounded-lg flex items-center justify-center">
              <Button size="lg" variant="success" className="w-full max-w-xs">
                <Play className="mr-2 h-4 w-4" />
                Start Session
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  // Session is active - show live timer and bill
  const now = new Date()
  const startedAt = new Date(session.started_at)
  const durationMinutes = Math.round((now.getTime() - startedAt.getTime()) / 60000)
  const { tableCharge, snackCharge, total } = calculateBill(durationMinutes, session.hourly_rate, session.snack_charge)

  const isCurrentSession = currentSession?.id === session.id

  return (
    <Card
      className={cn(
        "relative transition-all duration-200 border-2",
        "border-red-300 dark:border-red-700 shadow-lg",
        isCurrentSession && "ring-2 ring-blue-500"
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Table {table.number}</span>
            {table.name && <span className="text-sm text-muted-foreground">{table.name}</span>}
          </div>
          <Badge variant="destructive" className="text-xs">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Occupied
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <Clock className="h-3 w-3" />
              Duration
            </div>
            <div className="text-lg font-mono font-bold" style={{ color: accentColor }}>
              {formatDuration(durationMinutes)}
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 text-center">
            <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground mb-1">
              <DollarSign className="h-3 w-3" />
              Live Bill
            </div>
            <div className="text-lg font-mono font-bold text-green-600 dark:text-green-400">
              {formatCurrency(total)}
            </div>
          </div>
        </div>

        <div className="space-y-1 text-xs text-muted-foreground mb-3">
          <div className="flex justify-between">
            <span>Table Charge</span>
            <span className="font-medium">{formatCurrency(tableCharge)}</span>
          </div>
          {snackCharge > 0 && (
            <div className="flex justify-between">
              <span>Snacks</span>
              <span className="font-medium">{formatCurrency(snackCharge)}</span>
            </div>
          )}
          <div className="border-t pt-1 flex justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-green-600 dark:text-green-400">{formatCurrency(total)}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onViewSession(table, session)}
          >
            <Clock className="mr-1 h-3 w-3" />
            Details
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onAddSnacks(table, session)}
          >
            <Utensils className="mr-1 h-3 w-3" />
            Add Snacks
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="flex-1"
            onClick={() => onEndSession(table, session)}
          >
            <Square className="mr-1 h-3 w-3" />
            End
          </Button>
        </div>

        {session.status === "paused" && (
          <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/30 rounded text-center text-xs text-yellow-800 dark:text-yellow-200">
            Session Paused - Click Resume to continue
          </div>
        )}
      </CardContent>
    </Card>
  )
}