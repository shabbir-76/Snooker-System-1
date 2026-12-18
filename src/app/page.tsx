"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "./supabase-provider"
import { Dashboard } from "@/components/Dashboard"
import { LoginForm } from "@/components/LoginForm"
import { ClubSetup } from "@/components/ClubSetup"
import { useClubStore } from "@/lib/stores"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { club } = useClubStore()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (!club) {
    return <ClubSetup />
  }

  return <Dashboard />
}