"use client"

import { useEffect, useState } from "react"
import { Plus, RefreshCw, AlertTriangle, TrendingUp, Clock, DollarSign, Users, Settings, Menu, X, Bell, LogOut, Home, Table, Utensils, BarChart2, CreditCard } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import type { Table as TableType, Session, Club, DashboardStats } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { TableCard } from "./TableCard"
import { SessionDetailModal } from "./SessionDetailModal"
import { SnackPickerModal } from "./SnackPickerModal"
import { useTableStore, useSessionStore, useUIStore, useClubStore, useRealtimeStore } from "@/lib/stores"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [selectedTable, setSelectedTable] = useState<TableType | null>(null)
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)
  const [showSessionModal, setShowSessionModal] = useState(false)
  const [showSnackPicker, setShowSnackPicker] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const { club, user, setClub, setUser } = useClubStore()
  const { tables, setTables, selectedTableId, setSelectedTable: setStoreSelectedTable } = useTableStore()
  const { currentSession, sessionItems, setCurrentSession, clearSession, menuItems, setMenuItems, setSessionItems } = useSessionStore()
  const { sidebarOpen, activeTab, setActiveTab, notifications, addNotification, removeNotification } = useUIStore()
  const { isConnected, setConnected, setLastUpdate } = useRealtimeStore()

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      if (!club) return
      try {
        const [tablesData, menuData, statsData] = await Promise.all([
          api.getTables(club.id),
          api.getMenuItems(club.id),
          api.getDashboardStats(club.id),
        ])
        setTables(tablesData)
        setMenuItems(menuData)
        setStats(statsData)
        setLoading(false)
      } catch (error) {
        console.error("Failed to load data:", error)
        addNotification({ type: "error", message: "Failed to load dashboard data" })
        setLoading(false)
      }
    }
    loadData()
  }, [club])

  // Setup realtime subscriptions
  useEffect(() => {
    if (!club) return
    const tablesChannel = api.subscribeToTables(club.id, (payload) => {
      if (payload.eventType === "UPDATE") {
        const table = payload.new as TableType
        useTableStore.getState().updateTable(table)
        setLastUpdate(new Date())
      }
    })
    const sessionsChannel = api.subscribeToSessions(club.id, (payload) => {
      if (payload.eventType === "INSERT" || payload.eventType === "UPDATE") {
        const session = payload.new as Session
        if (session.status === "active" || session.status === "paused") {
          setCurrentSession(session)
          // Load session items
          api.getSessionItems(session.id).then(setSessionItems)
        }
        setLastUpdate(new Date())
      }
    })
    setConnected(true)
    return () => {
      tablesChannel.unsubscribe()
      sessionsChannel.unsubscribe()
      setConnected(false)
    }
  }, [club])

  const handleStartSession = async (table: TableType) => {
    if (!club || !user) return
    try {
      const hourlyRate = table.hourly_rate || club.hourly_rate
      const session = await api.createSession(club.id, table.id, hourlyRate, user.id)
      await api.updateTableStatus(table.id, "occupied", session.id)
      setCurrentSession(session)
      setSessionItems([])
      setSelectedTable(table)
      setSelectedSession(session)
      setShowSessionModal(true)
      addNotification({ type: "success", message: `Session started for Table ${table.number}` })
    } catch (error) {
      console.error("Failed to start session:", error)
      addNotification({ type: "error", message: "Failed to start session" })
    }
  }

  const handleViewSession = (table: TableType, session: Session) => {
    setSelectedTable(table)
    setSelectedSession(session)
    setCurrentSession(session)
    api.getSessionItems(session.id).then(setSessionItems)
    setShowSessionModal(true)
  }

  const handleAddSnacks = (table: TableType, session: Session) => {
    setSelectedTable(table)
    setSelectedSession(session)
    setCurrentSession(session)
    setShowSnackPicker(true)
  }

  const handleOpenEndSessionModal = (table: TableType, session: Session) => {
    setSelectedTable(table)
    setSelectedSession(session)
    setCurrentSession(session)
    api.getSessionItems(session.id).then(setSessionItems)
    setShowSessionModal(true)
  }

  const handleEndSession = async (paymentMethod: "cash" | "upi" | "card" | "wallet", paidAmount: number) => {
    if (!selectedSession) return
    try {
      const { session, bill } = await api.endSession(selectedSession.id, paymentMethod, paidAmount)
      clearSession()
      setShowSessionModal(false)
      addNotification({ type: "success", message: `Session ended. Bill: ${formatCurrency(bill.total)}` })
      // Refresh stats
      if (club) {
        const statsData = await api.getDashboardStats(club.id)
        setStats(statsData)
      }
    } catch (error) {
      console.error("Failed to end session:", error)
      addNotification({ type: "error", message: "Failed to end session" })
    }
  }

  const handlePauseResume = async () => {
    if (!selectedSession) return
    try {
      if (selectedSession.status === "active") {
        await api.pauseSession(selectedSession.id)
        setSelectedSession({ ...selectedSession, status: "paused" })
      } else {
        await api.resumeSession(selectedSession.id)
        setSelectedSession({ ...selectedSession, status: "active" })
      }
    } catch (error) {
      console.error("Failed to pause/resume:", error)
    }
  }

  const handleAddSnackItem = (item: any) => {
    if (!selectedSession || !user) return
    api.addSessionItem(selectedSession.id, item.id, 1, item.price, user.id)
    setShowSnackPicker(false)
  }

  const getStatusCounts = () => {
    return {
      free: tables.filter((t) => t.status === "free").length,
      occupied: tables.filter((t) => t.status === "occupied").length,
      reserved: tables.filter((t) => t.status === "reserved").length,
      maintenance: tables.filter((t) => t.status === "maintenance").length,
    }
  }

  const statusCounts = getStatusCounts()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Header */}
      <header className="border-b bg-card sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setShowMobileMenu(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                  <Table className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-bold text-lg">{club?.name || "Snooker Club"}</h1>
                  <p className="text-xs text-muted-foreground">{club?.address || "Indore, MP"}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-4 px-3 py-1 rounded-full bg-muted">
                <span className="flex items-center gap-1 text-sm">
                  <span className={cn("w-2 h-2 rounded-full", isConnected ? "bg-green-500" : "bg-red-500")} />
                  {isConnected ? "Live" : "Offline"}
                </span>
                <span className="text-xs text-muted-foreground">{new Date().toLocaleTimeString()}</span>
              </div>

              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user?.avatar_url || ""} alt={user?.name || ""} />
                      <AvatarFallback>{user?.name?.[0] || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium">{user?.name || "User"}</p>
                      <p className="text-xs text-muted-foreground">{user?.email || ""}</p>
                      <Badge variant="outline" className="w-fit capitalize">{user?.role || "staff"}</Badge>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setActiveTab("settings")}>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setActiveTab("reports")}>
                    <BarChart2 className="mr-2 h-4 w-4" />
                    Reports
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600" onClick={() => {}}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transition-transform duration-200 lg:relative lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="flex flex-col h-full">
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === "dashboard"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Home className="h-5 w-5" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab("tables")}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === "tables"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Table className="h-5 w-5" />
                Tables ({statusCounts.occupied}/{tables.length})
              </button>
              <button
                onClick={() => setActiveTab("menu")}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === "menu"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Utensils className="h-5 w-5" />
                Menu & Snacks
              </button>
              <button
                onClick={() => setActiveTab("reports")}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === "reports"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <BarChart2 className="h-5 w-5" />
                Reports
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  activeTab === "settings"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Settings className="h-5 w-5" />
                Settings
              </button>
            </nav>

            <div className="p-4 border-t">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded text-center">
                  <p className="font-bold text-green-700 dark:text-green-300">{statusCounts.free}</p>
                  <p className="text-green-600 dark:text-green-400">Free</p>
                </div>
                <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded text-center">
                  <p className="font-bold text-red-700 dark:text-red-300">{statusCounts.occupied}</p>
                  <p className="text-red-600 dark:text-red-400">Occupied</p>
                </div>
                <div className="bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded text-center">
                  <p className="font-bold text-yellow-700 dark:text-yellow-300">{statusCounts.reserved}</p>
                  <p className="text-yellow-600 dark:text-yellow-400">Reserved</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-900/30 p-2 rounded text-center">
                  <p className="font-bold text-gray-700 dark:text-gray-300">{statusCounts.maintenance}</p>
                  <p className="text-gray-600 dark:text-gray-400">Maint.</p>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => useUIStore.getState().setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-0 p-4 md:p-6">
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Today's Revenue</p>
                        <p className="text-3xl font-bold">{formatCurrency(stats?.today_revenue || 0)}</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Sessions Today</p>
                        <p className="text-3xl font-bold">{stats?.today_sessions || 0}</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <Clock className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Active Tables</p>
                        <p className="text-3xl font-bold">{statusCounts.occupied}</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                        <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Avg Duration</p>
                        <p className="text-3xl font-bold">{stats?.avg_session_duration || 0} min</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                        <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Tables Grid */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Tables</h2>
                  <Button onClick={() => setActiveTab("tables")}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Table
                  </Button>
                </div>
                <ScrollArea className="h-[calc(100vh-300px)] min-h-[400px]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {tables.map((table) => {
                      const session = table.current_session_id
                        ? tables.find((t) => t.current_session_id === table.current_session_id)?.current_session_id
                        : null
                      return (
                        <TableCard
                          key={table.id}
                          table={table}
                          session={null} // Will be fetched via realtime
                          onStartSession={handleStartSession}
                          onViewSession={handleViewSession}
                          onAddSnacks={handleAddSnacks}
                          onEndSession={handleOpenEndSessionModal}
                        />
                      )
                    })}
                  </div>
                </ScrollArea>
              </div>
            </div>
          )}

          {activeTab === "tables" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Table Management</h2>
                <Button onClick={() => {}}>Add Table</Button>
              </div>
              <ScrollArea className="h-[calc(100vh-250px)] min-h-[400px]">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {tables.map((table) => (
                    <TableCard
                      key={table.id}
                      table={table}
                      session={null}
                      onStartSession={handleStartSession}
                      onViewSession={handleViewSession}
                      onAddSnacks={handleAddSnacks}
                      onEndSession={handleOpenEndSessionModal}
                    />
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {activeTab === "menu" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Menu & Snacks</h2>
                <Button onClick={() => {}}>Add Item</Button>
              </div>
              <Card>
                <CardContent className="p-0">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="p-4 text-left">Item</th>
                        <th className="p-4 text-left">Category</th>
                        <th className="p-4 text-right">Price</th>
                        <th className="p-4 text-center">Status</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {menuItems.map((item) => (
                        <tr key={item.id} className="border-b last:border-0 hover:bg-muted/50">
                          <td className="p-4">
                            <p className="font-medium">{item.name}</p>
                            {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
                          </td>
                          <td className="p-4">
                            <Badge variant="outline" className="capitalize">{item.category}</Badge>
                          </td>
                          <td className="p-4 text-right font-medium">{formatCurrency(item.price)}</td>
                          <td className="p-4 text-center">
                            <Badge variant={item.is_available ? "success" : "secondary"}>
                              {item.is_available ? "Available" : "Unavailable"}
                            </Badge>
                          </td>
                          <td className="p-4 text-right">
                            <Button variant="ghost" size="icon">Edit</Button>
                            <Button variant="ghost" size="icon" className="text-red-500">Delete</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Daily Reports</h2>
                <Button variant="outline">Export CSV</Button>
              </div>
              <Card>
                <CardContent className="p-6">
                  <p className="text-muted-foreground">Report generation feature coming soon...</p>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-6 max-w-2xl">
              <h2 className="text-xl font-semibold">Settings</h2>
              <Card>
                <CardHeader>
                  <CardTitle>Club Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Hourly Rate</Label>
                    <Input type="number" defaultValue={club?.hourly_rate} className="mt-1 w-full max-w-xs" />
                  </div>
                  <div>
                    <Label>Tax Percentage</Label>
                    <Input type="number" defaultValue="0" className="mt-1 w-full max-w-xs" />
                  </div>
                  <div>
                    <Label>Opening Time</Label>
                    <Input type="time" defaultValue={club?.opening_time} className="mt-1 w-full max-w-xs" />
                  </div>
                  <div>
                    <Label>Closing Time</Label>
                    <Input type="time" defaultValue={club?.closing_time} className="mt-1 w-full max-w-xs" />
                  </div>
                  <Button>Save Settings</Button>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>

      {/* Session Detail Modal */}
      <SessionDetailModal
        session={selectedSession}
        table={selectedTable}
        menuItems={menuItems}
        isOpen={showSessionModal}
        onClose={() => { setShowSessionModal(false); clearSession(); }}
        onAddItem={handleAddSnackItem}
        onEndSession={handleEndSession}
        onPauseResume={handlePauseResume}
        hourlyRate={club?.hourly_rate || 0}
        onShowSnackPicker={() => setShowSnackPicker(true)}
      />

      {/* Snack Picker Modal */}
      <SnackPickerModal
        menuItems={menuItems}
        isOpen={showSnackPicker}
        onClose={() => setShowSnackPicker(false)}
        onAddItem={handleAddSnackItem}
      />

      {/* Notifications */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {notifications.map((notification) => (
          <Card key={notification.id} className="w-80 shadow-lg animate-in slide-in-from-right">
            <CardContent className="p-4 flex items-start gap-3">
              <div className={cn(
                "w-2 h-2 rounded-full mt-1 flex-shrink-0",
                notification.type === "success" && "bg-green-500",
                notification.type === "error" && "bg-red-500",
                notification.type === "warning" && "bg-yellow-500",
                notification.type === "info" && "bg-blue-500"
              )} />
              <p className="text-sm flex-1">{notification.message}</p>
              <Button variant="ghost" size="icon" onClick={() => removeNotification(notification.id)}>
                <X className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}