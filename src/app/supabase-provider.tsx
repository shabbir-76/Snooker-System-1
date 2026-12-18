"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"
import { createClient } from "@supabase/supabase-js"
import type { User, Session as SupabaseSession } from "@supabase/supabase-js"
import type { Database } from "@/lib/database.types"
import { useClubStore, useUIStore } from "@/lib/stores"
import { api } from "@/lib/api"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co"
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key"

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

interface AuthContextType {
  user: User | null
  session: SupabaseSession | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signUp: (email: string, password: string, name: string, clubId: string) => Promise<{ error: any }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<SupabaseSession | null>(null)
  const [loading, setLoading] = useState(true)
  const { setClub, setUser: setStoreUser } = useClubStore()
  const { addNotification } = useUIStore()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)

      if (session?.user) {
        // Fetch user profile and club
        const { data: profile } = await supabase
          .from("users")
          .select("*, clubs(*)")
          .eq("id", session.user.id)
          .single()
        if (profile) {
          setStoreUser(profile)
          if (profile.clubs) {
            setClub(profile.clubs)
          }
        }
      } else {
        setStoreUser(null)
        setClub(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error }
  }

  const signUp = async (email: string, password: string, name: string, clubId: string) => {
    const { error } = await supabase.auth.signUp({ email, password })
    if (!error) {
      // Create user profile
      const { error: profileError } = await supabase.from("users").insert({
        id: (await supabase.auth.getUser()).data.user?.id,
        club_id: clubId,
        email,
        name,
        role: "owner",
      })
      if (profileError) addNotification({ type: "error", message: "Failed to create profile" })
    }
    return { error }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error("useAuth must be used within SupabaseProvider")
  return context
}