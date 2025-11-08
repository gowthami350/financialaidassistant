"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface Application {
  id: string
  scholarship_id: string
  status: string
  submitted_at: string
  scholarships: {
    name: string
    amount: number
    deadline: string
  }
}

export function ApplicationsList() {
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/applications")
      if (!response.ok) throw new Error("Failed to fetch applications")
      const data = await response.json()
      setApplications(data.applications || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      draft: "bg-muted",
      submitted: "bg-primary",
      accepted: "bg-accent",
      rejected: "bg-destructive",
      withdrawn: "bg-muted",
    }
    return colors[status] || "bg-muted"
  }

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Spinner />
      </div>
    )
  }

  const drafts = applications.filter((a) => a.status === "draft")
  const submitted = applications.filter((a) => a.status === "submitted")
  const accepted = applications.filter((a) => a.status === "accepted")
  const rejected = applications.filter((a) => a.status === "rejected")

  return (
    <Card>
      <CardHeader>
        <CardTitle>My Applications</CardTitle>
        <CardDescription>Track your scholarship applications</CardDescription>
      </CardHeader>
      <CardContent>
        {error && <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded">{error}</div>}

        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="all">All ({applications.length})</TabsTrigger>
            <TabsTrigger value="draft">Draft ({drafts.length})</TabsTrigger>
            <TabsTrigger value="submitted">Submitted ({submitted.length})</TabsTrigger>
            <TabsTrigger value="accepted">Accepted ({accepted.length})</TabsTrigger>
            <TabsTrigger value="rejected">Rejected ({rejected.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-3 mt-4">
            {applications.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No applications yet. Start applying to scholarships!
              </p>
            ) : (
              applications.map((app) => (
                <ApplicationCard
                  key={app.id}
                  application={app}
                  getStatusColor={getStatusColor}
                  getStatusText={getStatusText}
                />
              ))
            )}
          </TabsContent>

          <TabsContent value="draft" className="space-y-3 mt-4">
            {drafts.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                getStatusColor={getStatusColor}
                getStatusText={getStatusText}
              />
            ))}
          </TabsContent>

          <TabsContent value="submitted" className="space-y-3 mt-4">
            {submitted.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                getStatusColor={getStatusColor}
                getStatusText={getStatusText}
              />
            ))}
          </TabsContent>

          <TabsContent value="accepted" className="space-y-3 mt-4">
            {accepted.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                getStatusColor={getStatusColor}
                getStatusText={getStatusText}
              />
            ))}
          </TabsContent>

          <TabsContent value="rejected" className="space-y-3 mt-4">
            {rejected.map((app) => (
              <ApplicationCard
                key={app.id}
                application={app}
                getStatusColor={getStatusColor}
                getStatusText={getStatusText}
              />
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function ApplicationCard({
  application,
  getStatusColor,
  getStatusText,
}: { application: Application; getStatusColor: any; getStatusText: any }) {
  const daysUntilDeadline = Math.ceil(
    (new Date(application.scholarships.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
  )

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
      <div className="flex-1">
        <h3 className="font-medium">{application.scholarships.name}</h3>
        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
          <span>${application.scholarships.amount.toLocaleString()}</span>
          <span>Deadline: {new Date(application.scholarships.deadline).toLocaleDateString()}</span>
          {daysUntilDeadline >= 0 && (
            <span className={daysUntilDeadline <= 7 ? "text-destructive font-medium" : ""}>
              {daysUntilDeadline} days left
            </span>
          )}
        </div>
      </div>
      <Badge className={`${getStatusColor(application.status)} text-xs`}>{getStatusText(application.status)}</Badge>
    </div>
  )
}
