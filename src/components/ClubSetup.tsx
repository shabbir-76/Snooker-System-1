"use client"

import { useState } from "react"
import { Table, Loader2, CheckCircle } from "lucide-react"
import { useAuth } from "@/app/supabase-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { useClubStore } from "@/lib/stores"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

const tableTypes = [
  { value: "snooker", label: "Snooker (12ft)" },
  { value: "pool", label: "Pool (9ft)" },
  { value: "billiards", label: "Billiards (10ft)" },
]

export function ClubSetup() {
  const { user } = useAuth()
  const router = useRouter()
  const { setClub } = useClubStore()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Step 1: Club Info
  const [clubName, setClubName] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [hourlyRate, setHourlyRate] = useState(200)
  const [tablesCount, setTablesCount] = useState(6)
  const [openingTime, setOpeningTime] = useState("10:00")
  const [closingTime, setClosingTime] = useState("23:00")

  // Step 2: Tables
  const [tables, setTables] = useState<Array<{ number: number; type: string; name: string }>>([])

  const handleNext = () => {
    if (step === 1) {
      if (!clubName || !address || !phone) {
        setError("Please fill all required fields")
        return
      }
      // Generate table configs
      const newTables = Array.from({ length: tablesCount }, (_, i) => ({
        number: i + 1,
        type: "snooker",
        name: "",
      }))
      setTables(newTables)
      setStep(2)
      setError("")
    }
  }

  const handleBack = () => setStep(step - 1)

  const handleSubmit = async () => {
    setLoading(true)
    setError("")

    try {
      // Create club
      const club = await api.createClub({
        name: clubName,
        address,
        phone,
        email: email || user?.email || "",
        hourly_rate: hourlyRate,
        currency: "INR",
        timezone: "Asia/Kolkata",
        tables_count: tablesCount,
        opening_time: openingTime,
        closing_time: closingTime,
        logo_url: null,
        primary_color: null,
      })

      // Create tables
      for (const table of tables) {
        await api.createTable({
          club_id: club.id,
          number: table.number,
          name: table.name || null,
          type: table.type as "snooker" | "pool" | "billiards",
          status: "free",
          hourly_rate: hourlyRate,
          current_session_id: null,
        })
      }

      // Create default menu items
      const defaultItems = [
        { name: "Samosa", price: 30, category: "snacks" },
        { name: "French Fries", price: 80, category: "snacks" },
        { name: "Sandwich", price: 60, category: "food" },
        { name: "Tea", price: 15, category: "beverages" },
        { name: "Coffee", price: 25, category: "beverages" },
        { name: "Cold Drink", price: 30, category: "beverages" },
        { name: "Water Bottle", price: 20, category: "beverages" },
        { name: "Chips Packet", price: 20, category: "snacks" },
      ]

      for (const item of defaultItems) {
        await api.createMenuItem({
          club_id: club.id,
          name: item.name,
          price: item.price,
          category: item.category as any,
          is_available: true,
          description: null,
          image_url: null,
        })
      }

      // Create club settings
      await api.updateClubSettings(club.id, {
        default_hourly_rate: hourlyRate,
        fifteen_min_increment_rate: hourlyRate / 4,
        tax_percentage: 0,
        currency: "INR",
        auto_print_bill: false,
        require_payment_on_close: true,
        session_timeout_minutes: 0,
        enable_reservations: false,
      })

      setClub(club)
      router.push("/")
    } catch (err: any) {
      setError(err.message || "Failed to create club")
    } finally {
      setLoading(false)
    }
  }

  if (step === 1) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="w-full max-w-2xl">
          <Card className="shadow-xl">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 rounded-xl bg-primary flex items-center justify-center">
                <Table className="h-8 w-8 text-primary-foreground" />
              </div>
              <CardTitle className="text-2xl">Setup Your Club</CardTitle>
              <CardDescription>
                Enter your club details to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="clubName">Club Name *</Label>
                    <Input
                      id="clubName"
                      value={clubName}
                      onChange={(e) => setClubName(e.target.value)}
                      placeholder="e.g., Headquarter Indore"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 99930 45147"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Full address with landmark"
                    rows={2}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="club@example.com"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate (₹) *</Label>
                    <Input
                      id="hourlyRate"
                      type="number"
                      value={hourlyRate}
                      onChange={(e) => setHourlyRate(Number(e.target.value))}
                      min="50"
                      max="5000"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tablesCount">Number of Tables *</Label>
                    <Input
                      id="tablesCount"
                      type="number"
                      value={tablesCount}
                      onChange={(e) => setTablesCount(Number(e.target.value))}
                      min="1"
                      max="20"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="openingTime">Opening Time</Label>
                    <Input
                      id="openingTime"
                      type="time"
                      value={openingTime}
                      onChange={(e) => setOpeningTime(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="closingTime">Closing Time</Label>
                    <Input
                      id="closingTime"
                      type="time"
                      value={closingTime}
                      onChange={(e) => setClosingTime(e.target.value)}
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/30 rounded-lg">
                    {error}
                  </div>
                )}

                <Button onClick={handleNext} className="w-full" size="lg">
                  Next: Configure Tables
                  <Table className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="w-full max-w-4xl">
        <Card className="shadow-xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">Configure Tables</CardTitle>
                <CardDescription>
                  Set up each table type and name
                </CardDescription>
              </div>
              <Button variant="ghost" onClick={handleBack}>Back</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tables.map((table, index) => (
                <div key={index} className="border rounded-lg p-4 bg-muted/30">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold">Table {table.number}</h4>
                    <Badge variant="outline" className="capitalize">{table.type}</Badge>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Table Type</Label>
                      <select
                        value={table.type}
                        onChange={(e) => {
                          const newTables = [...tables]
                          newTables[index] = { ...newTables[index], type: e.target.value }
                          setTables(newTables)
                        }}
                        className="w-full px-3 py-2 border rounded-md bg-background"
                      >
                        {tableTypes.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`table-name-${index}`}>Table Name (Optional)</Label>
                      <Input
                        id={`table-name-${index}`}
                        value={table.name}
                        onChange={(e) => {
                          const newTables = [...tables]
                          newTables[index] = { ...newTables[index], name: e.target.value }
                          setTables(newTables)
                        }}
                        placeholder="e.g., VIP Table, Main Hall"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-4 p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/30 rounded-lg">
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" onClick={handleBack}>Back</Button>
              <Button onClick={handleSubmit} size="lg" loading={loading}>
                Create Club & Start
                <CheckCircle className="ml-2 h-4 w-4" />
                {loading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}