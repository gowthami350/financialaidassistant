"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function DashboardHeader() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSignOut = async () => {
    setLoading(true)
    try {
      await fetch("/api/auth/sign-out", { method: "POST" })
      router.push("/")
    } catch (error) {
      console.error("Sign out error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
            FA
          </div>
          <h1 className="text-2xl font-bold text-foreground">Financial Aid</h1>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/dashboard/profile" className="text-sm text-muted-foreground hover:text-foreground">
            Profile
          </Link>
          <Button variant="ghost" size="sm" onClick={handleSignOut} disabled={loading}>
            {loading ? "Signing out..." : "Sign Out"}
          </Button>
        </div>
      </div>
    </header>
  )
}
