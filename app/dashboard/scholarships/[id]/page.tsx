"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { DashboardHeader } from "@/components/dashboard/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Spinner } from "@/components/ui/spinner"
import Link from "next/link"

export default function ScholarshipDetailPage() {
  const params = useParams()
  const [scholarship, setScholarship] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchScholarship()
    }
  }, [params.id])

  const fetchScholarship = async () => {
    try {
      const response = await fetch("/api/scholarships")
      if (!response.ok) throw new Error("Failed to fetch scholarships")
      const data = await response.json()
      const scholarship = data.scholarships?.find((s: any) => s.id === params.id)
      setScholarship(scholarship)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    setApplying(true)
    setError("")
    setSuccess(false)

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scholarship_id: scholarship.id,
          status: "draft",
          application_data: {},
        }),
      })

      if (!response.ok) throw new Error("Failed to create application")

      setSuccess(true)
      setTimeout(() => {
        window.location.href = "/dashboard"
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <div className="flex items-center justify-center h-64">
          <Spinner />
        </div>
      </div>
    )
  }

  if (!scholarship) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="container mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertDescription>Scholarship not found</AlertDescription>
          </Alert>
          <Link href="/dashboard" className="mt-4 block">
            <Button>Back to Dashboard</Button>
          </Link>
        </main>
      </div>
    )
  }

  const daysUntilDeadline = Math.ceil(
    (new Date(scholarship.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
  )

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Link href="/dashboard" className="text-primary hover:underline mb-6 block text-sm">
          ← Back to Dashboard
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-3xl mb-2">{scholarship.name}</CardTitle>
                <CardDescription>{scholarship.organization}</CardDescription>
              </div>
              <Badge variant="outline" className="text-lg px-3 py-1">
                ${scholarship.amount.toLocaleString()}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert>
                <AlertDescription>Application created successfully!</AlertDescription>
              </Alert>
            )}

            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{scholarship.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-1">Award Type</h4>
                <p className="text-muted-foreground capitalize">{scholarship.award_type?.replace("_", " ")}</p>
              </div>

              <div>
                <h4 className="font-semibold mb-1">Frequency</h4>
                <p className="text-muted-foreground capitalize">{scholarship.frequency?.replace("_", " ")}</p>
              </div>

              <div>
                <h4 className="font-semibold mb-1">Deadline</h4>
                <p className="text-muted-foreground">{new Date(scholarship.deadline).toLocaleDateString()}</p>
                <p
                  className={
                    daysUntilDeadline <= 7 ? "text-destructive font-medium text-sm" : "text-sm text-muted-foreground"
                  }
                >
                  {daysUntilDeadline > 0 ? `${daysUntilDeadline} days remaining` : "Deadline passed"}
                </p>
              </div>

              <div>
                <h4 className="font-semibold mb-1">Contact</h4>
                <p className="text-muted-foreground text-sm break-all">{scholarship.contact_email}</p>
              </div>
            </div>

            {scholarship.eligibility_requirements && (
              <div>
                <h3 className="font-semibold mb-2">Eligibility Requirements</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  {Object.entries(scholarship.eligibility_requirements).map(([key, value]: [string, any]) => (
                    <li key={key}>
                      <span className="capitalize">
                        {key.replace(/_/g, " ")}: {JSON.stringify(value)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Button onClick={handleApply} disabled={applying || daysUntilDeadline <= 0} className="w-full" size="lg">
              {applying ? "Creating Application..." : "Start Application"}
            </Button>

            {daysUntilDeadline <= 0 && (
              <Alert variant="destructive">
                <AlertDescription>This scholarship deadline has passed</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
