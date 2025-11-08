"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"

interface Deadline {
  id: string
  name: string
  deadline: string
  amount: number
  daysRemaining: number
}

export function DeadlinesCalendar() {
  const [deadlines, setDeadlines] = useState<Deadline[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDeadlines()
  }, [])

  const fetchDeadlines = async () => {
    try {
      const response = await fetch("/api/scholarships")
      if (!response.ok) throw new Error("Failed to fetch scholarships")
      const data = await response.json()

      const now = new Date()
      const upcoming = data.scholarships
        .filter((s: any) => {
          const deadline = new Date(s.deadline)
          const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          return daysRemaining >= 0 && daysRemaining <= 30
        })
        .map((s: any) => {
          const deadline = new Date(s.deadline)
          const daysRemaining = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
          return {
            id: s.id,
            name: s.name,
            deadline: s.deadline,
            amount: s.amount,
            daysRemaining,
          }
        })
        .sort((a: Deadline, b: Deadline) => a.daysRemaining - b.daysRemaining)

      setDeadlines(upcoming)
    } catch (error) {
      console.error("Failed to fetch deadlines:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-40">
          <Spinner />
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Deadlines</CardTitle>
        <CardDescription>Next 30 days</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {deadlines.length === 0 ? (
          <Alert>
            <AlertDescription>No upcoming deadlines in the next 30 days</AlertDescription>
          </Alert>
        ) : (
          deadlines.map((deadline) => (
            <div
              key={deadline.id}
              className={`p-3 border-l-4 rounded flex items-center justify-between ${
                deadline.daysRemaining <= 7
                  ? "border-l-destructive bg-destructive/5"
                  : deadline.daysRemaining <= 14
                    ? "border-l-accent bg-accent/5"
                    : "border-l-primary bg-primary/5"
              }`}
            >
              <div className="flex-1">
                <h4 className="font-medium">{deadline.name}</h4>
                <p className="text-sm text-muted-foreground">${deadline.amount.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{new Date(deadline.deadline).toLocaleDateString()}</p>
                <p
                  className={`text-xs font-bold ${
                    deadline.daysRemaining <= 7
                      ? "text-destructive"
                      : deadline.daysRemaining <= 14
                        ? "text-accent"
                        : "text-primary"
                  }`}
                >
                  {deadline.daysRemaining === 0 ? "Today!" : `${deadline.daysRemaining} days`}
                </p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
