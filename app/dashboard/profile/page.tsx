"use client"

import { DashboardHeader } from "@/components/dashboard/header"
import { ProfileForm } from "@/components/dashboard/profile-form"

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8 space-y-8">
        <div>
          <h2 className="text-3xl font-bold mb-2">Your Profile</h2>
          <p className="text-muted-foreground">Update your information to get better scholarship recommendations</p>
        </div>

        <div className="max-w-2xl">
          <ProfileForm />
        </div>
      </main>
    </div>
  )
}
