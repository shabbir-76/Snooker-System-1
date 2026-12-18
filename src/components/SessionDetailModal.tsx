"use client"

import { useEffect, useState } from "react"
import { X, Plus, Minus, Trash2, Clock, DollarSign, Utensils, Pause, Play, Square, CreditCard, Wallet, Receipt, ArrowDownLeft } from "lucide-react"
import { formatCurrency, formatDuration, calculateBill, getCurrentISTTime } from "@/lib/utils"
import type { Session, SessionItem, MenuItem } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSessionStore, useTableStore } from "@/lib/stores"
import { api } from "@/lib/api"
import { useAuth } from "@/app/supabase-provider"
import { cn } from "@/lib/utils"

interface SessionDetailModalProps {
  session: Session | null
  table: any
  menuItems: MenuItem[]
  isOpen: boolean
  onClose: () => void
  onAddItem: (item: MenuItem) => void
  onEndSession: (paymentMethod: "cash" | "upi" | "card" | "wallet", paidAmount: number) => void
  onPauseResume: () => void
  hourlyRate: number
  onShowSnackPicker: () => void
}

export function SessionDetailModal({
  session,
  table,
  menuItems,
  isOpen,
  onClose,
  onAddItem,
  onEndSession,
  onPauseResume,
  hourlyRate,
  onShowSnackPicker,
}: SessionDetailModalProps) {
  const [durationMinutes, setDurationMinutes] = useState(0)
  const [snackItems, setSnackItems] = useState<SessionItem[]>([])
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "card" | "wallet">("cash")
  const [paidAmount, setPaidAmount] = useState("")
  const [showPayment, setShowPayment] = useState(false)
  const { sessionItems, setSessionItems, currentSession } = useSessionStore()
  const { user } = useAuth()

  useEffect(() => {
    if (session) {
      const interval = setInterval(() => {
        const now = getCurrentISTTime()
        const startedAt = new Date(session.started_at)
        const mins = Math.round((now.getTime() - startedAt.getTime()) / 60000)
        setDurationMinutes(mins)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [session])

  useEffect(() => {
    if (session) {
      setSnackItems(sessionItems)
    }
  }, [sessionItems, session])

  const { tableCharge, snackCharge, total } = calculateBill(durationMinutes, hourlyRate, session?.snack_charge || 0)
  const change = paidAmount ? Math.max(0, parseFloat(paidAmount) - total) : 0

  const handleAddSnack = () => {
    onShowSnackPicker()
  }

  const handleQuantityChange = (itemId: string, delta: number) => {
    const item = snackItems.find((si) => si.id === itemId)
    if (!item) return
    const newQty = Math.max(1, item.quantity + delta)
    // Update via store action
  }

  const handleRemoveItem = (itemId: string) => {
    // Remove via store action
  }

  if (!session) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div>
              <span className="text-2xl font-bold">Table {table.number}</span>
              {table.name && <span className="ml-2 text-lg text-muted-foreground">{table.name}</span>}
            </div>
            <Badge variant={session.status === "active" ? "destructive" : "warning"}>
              {session.status === "active" ? "Active" : "Paused"}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <DialogContent className="p-0">
          <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg mb-4">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="text-2xl font-bold font-mono" style={{ color: "#2563eb" }}>
                {formatDuration(durationMinutes)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Table Charge</p>
              <p className="text-2xl font-bold font-mono text-green-600">
                {formatCurrency(tableCharge)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Total Bill</p>
              <p className="text-2xl font-bold font-mono text-red-600">
                {formatCurrency(total)}
              </p>
            </div>
          </div>

          <Separator />

          <div className="p-4">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Utensils className="h-4 w-4" />
              Snacks & Items
            </h4>

            {snackItems.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Utensils className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p>No items added yet</p>
                <p className="text-sm">Click "Add Snacks" to add items</p>
              </div>
            ) : (
              <div className="space-y-2 mb-4">
                {snackItems.map((item) => {
                  const menuItem = menuItems.find((mi) => mi.id === item.menu_item_id)
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium">{menuItem?.name || "Item"}</p>
                          <p className="text-sm text-muted-foreground">{formatCurrency(item.unit_price)} each</p>
                        </div>
                      </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleQuantityChange(item.id, -1)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <Button variant="ghost" size="icon" onClick={() => handleQuantityChange(item.id, 1)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                      <span className="w-20 text-right font-medium">{formatCurrency(item.total_price)}</span>
                      <Button variant="ghost" size="icon" onClick={() => handleRemoveItem(item.id)} className="text-red-500">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Snacks Total</span>
                  <span>{formatCurrency(snackCharge)}</span>
                </div>
              </div>
            )}

            <Button
              variant="outline"
              className="w-full"
              onClick={handleAddSnack}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add More Snacks
            </Button>
          </div>

          <Separator />

          {!showPayment ? (
            <DialogFooter className="flex flex-col gap-2 p-4">
              <Button
                variant={session.status === "active" ? "default" : "success"}
                size="lg"
                className="w-full"
                onClick={onPauseResume}
              >
                {session.status === "active" ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause Session
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Resume Session
                  </>
                )}
              </Button>
              <Button
                variant="destructive"
                size="lg"
                className="w-full"
                onClick={() => setShowPayment(true)}
              >
                <Square className="mr-2 h-4 w-4" />
                End Session & Pay
              </Button>
              <Button variant="ghost" size="lg" className="w-full" onClick={onClose}>
                <X className="mr-2 h-4 w-4" />
                Close
              </Button>
            </DialogFooter>
          ) : (
            <div className="p-4 space-y-4">
              <h4 className="font-semibold">Payment</h4>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as "cash" | "upi" | "card" | "wallet")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">💵 Cash</SelectItem>
                    <SelectItem value="upi">📱 UPI</SelectItem>
                    <SelectItem value="card">💳 Card</SelectItem>
                    <SelectItem value="wallet">👛 Wallet</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Amount Received</Label>
                <Input
                  type="number"
                  step="1"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  placeholder="Enter amount received"
                  className="text-2xl font-bold text-center"
                />
              </div>

              {paidAmount && (
                <div className="bg-green-50 dark:bg-green-900/30 p-3 rounded-lg">
                  <div className="flex justify-between">
                    <span>Total Due</span>
                    <span className="font-bold">{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Received</span>
                    <span className="font-bold">{formatCurrency(parseFloat(paidAmount))}</span>
                  </div>
                  <div className="flex justify-between text-green-600 font-bold">
                    <span>Change</span>
                    <span>{formatCurrency(change)}</span>
                  </div>
                </div>
              )}

              <DialogFooter className="flex flex-col gap-2">
                <Button
                  variant="default"
                  size="lg"
                  className="w-full"
                  onClick={() => onEndSession(paymentMethod, parseFloat(paidAmount) || 0)}
                  disabled={!paidAmount || parseFloat(paidAmount) < total}
                >
                  <Receipt className="mr-2 h-4 w-4" />
                  Complete Payment & Print Bill
                </Button>
                <Button variant="ghost" size="lg" className="w-full" onClick={() => setShowPayment(false)}>
                  <ArrowDownLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </DialogContent>
    </Dialog>
  )
}