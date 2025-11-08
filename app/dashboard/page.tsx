"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard/header"
import { StatsOverview } from "@/components/dashboard/stats-overview"
import { ApplicationsList } from "@/components/dashboard/applications-list"
import { DeadlinesCalendar } from "@/components/dashboard/deadlines-calendar"
import { ChatInterface } from "@/components/ai/chat-interface"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalApplications: 0,
    upcomingDeadlines: 0,
    potentialFunding: 0,
    acceptedScholarships: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [appsRes, scholarsRes] = await Promise.all([fetch("/api/applications"), fetch("/api/scholarships")])

      if (appsRes.ok && scholarsRes.ok) {
        const appsData = await appsRes.json()
        const scholarsData = await scholarsRes.json()

        const applications = appsData.applications || []
        const scholarships = scholarsData.scholarships || []

        const now = new Date()
        const upcomingDeadlines = scholarships.filter((s: any) => {
          const deadline = new Date(s.deadline)
          const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          return daysRemaining >= 0 && daysRemaining <= 14
        }).length

        const accepted = applications.filter((a: any) => a.status === "accepted").length

        const potentialFunding = scholarships.reduce((sum: number, s: any) => sum + (s.amount || 0), 0)

        setStats({
          totalApplications: applications.length,
          upcomingDeadlines,
          potentialFunding,
          acceptedScholarships: accepted,
        })
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8 space-y-8">
        <div>
          <h2 className="text-3xl font-bold mb-2">Welcome back!</h2>
          <p className="text-muted-foreground">Here's your scholarship journey at a glance</p>
        </div>

        {!loading && <StatsOverview {...stats} />}

        <Tabs defaultValue="applications" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="applications">Applications</TabsTrigger>
            <TabsTrigger value="deadlines">Deadlines</TabsTrigger>
            <TabsTrigger value="assistant">AI Assistant</TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="mt-6">
            <ApplicationsList />
          </TabsContent>

          <TabsContent value="deadlines" className="mt-6">
            <DeadlinesCalendar />
          </TabsContent>

          <TabsContent value="assistant" className="mt-6 h-96">
            <ChatInterface />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
