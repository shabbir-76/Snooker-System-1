import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"
import type { Table, Session, MenuItem, SessionItem, Club, User, ClubSettings } from "./types"

interface ClubStore {
  club: Club | null
  settings: ClubSettings | null
  user: User | null
  setClub: (club: Club | null) => void
  setSettings: (settings: ClubSettings | null) => void
  setUser: (user: User | null) => void
  clearClub: () => void
}

export const useClubStore = create<ClubStore>()(
  persist(
    (set) => ({
      club: null,
      settings: null,
      user: null,
      setClub: (club) => set({ club }),
      setSettings: (settings) => set({ settings }),
      setUser: (user) => set({ user }),
      clearClub: () => set({ club: null, settings: null, user: null }),
    }),
    {
      name: "club-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ club: state.club, settings: state.settings, user: state.user }),
    }
  )
)

interface TableStore {
  tables: Table[]
  selectedTableId: string | null
  setTables: (tables: Table[]) => void
  updateTable: (table: Table) => void
  setSelectedTable: (id: string | null) => void
  getTable: (id: string) => Table | undefined
  getTablesByStatus: (status: Table["status"]) => Table[]
}

export const useTableStore = create<TableStore>((set, get) => ({
  tables: [],
  selectedTableId: null,
  setTables: (tables) => set({ tables }),
  updateTable: (table) =>
    set((state) => ({
      tables: state.tables.map((t) => (t.id === table.id ? table : t)),
    })),
  setSelectedTable: (id) => set({ selectedTableId: id }),
  getTable: (id) => get().tables.find((t) => t.id === id),
  getTablesByStatus: (status) => get().tables.filter((t) => t.status === status),
}))

interface SessionStore {
  currentSession: Session | null
  sessionItems: SessionItem[]
  menuItems: MenuItem[]
  setCurrentSession: (session: Session | null) => void
  updateSession: (updates: Partial<Session>) => void
  setSessionItems: (items: SessionItem[]) => void
  addSessionItem: (item: SessionItem) => void
  removeSessionItem: (itemId: string) => void
  updateSessionItem: (itemId: string, quantity: number) => void
  setMenuItems: (items: MenuItem[]) => void
  clearSession: () => void
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  currentSession: null,
  sessionItems: [],
  menuItems: [],
  setCurrentSession: (session) => set({ currentSession: session }),
  updateSession: (updates) =>
    set((state) => ({
      currentSession: state.currentSession ? { ...state.currentSession, ...updates } : null,
    })),
  setSessionItems: (items) => set({ sessionItems: items }),
  addSessionItem: (item) => set((state) => ({ sessionItems: [...state.sessionItems, item] })),
  removeSessionItem: (itemId) =>
    set((state) => ({ sessionItems: state.sessionItems.filter((i) => i.id !== itemId) })),
  updateSessionItem: (itemId, quantity) =>
    set((state) => ({
      sessionItems: state.sessionItems.map((i) =>
        i.id === itemId ? { ...i, quantity, total_price: i.unit_price * quantity } : i
      ),
    })),
  setMenuItems: (items) => set({ menuItems: items }),
  clearSession: () => set({ currentSession: null, sessionItems: [] }),
}))

interface UIStore {
  sidebarOpen: boolean
  activeTab: "dashboard" | "tables" | "menu" | "reports" | "settings"
  notifications: Array<{ id: string; type: "success" | "error" | "warning" | "info"; message: string }>
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setActiveTab: (tab: UIStore["activeTab"]) => void
  addNotification: (notification: Omit<UIStore["notifications"][0], "id">) => void
  removeNotification: (id: string) => void
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  activeTab: "dashboard",
  notifications: [],
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  addNotification: (notification) =>
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id: Date.now().toString() }],
    })),
  removeNotification: (id) =>
    set((state) => ({ notifications: state.notifications.filter((n) => n.id !== id) })),
}))

interface RealtimeStore {
  isConnected: boolean
  lastUpdate: Date | null
  setConnected: (connected: boolean) => void
  setLastUpdate: (date: Date) => void
}

export const useRealtimeStore = create<RealtimeStore>((set) => ({
  isConnected: false,
  lastUpdate: null,
  setConnected: (connected) => set({ isConnected: connected }),
  setLastUpdate: (date) => set({ lastUpdate: date }),
}))