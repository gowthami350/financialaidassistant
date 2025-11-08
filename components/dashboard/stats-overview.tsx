"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface StatsOverviewProps {
  totalApplications: number
  upcomingDeadlines: number
  potentialFunding: number
  acceptedScholarships: number
}

export function StatsOverview({
  totalApplications,
  upcomingDeadlines,
  potentialFunding,
  acceptedScholarships,
}: StatsOverviewProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{totalApplications}</div>
          <p className="text-xs text-muted-foreground mt-1">Active applications</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Upcoming Deadlines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-accent">{upcomingDeadlines}</div>
          <p className="text-xs text-muted-foreground mt-1">In next 14 days</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Potential Funding</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-primary">${(potentialFunding / 1000).toFixed(0)}K</div>
          <p className="text-xs text-muted-foreground mt-1">If all awarded</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-muted-foreground">Accepted</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{acceptedScholarships}</div>
          <p className="text-xs text-muted-foreground mt-1">Scholarships won</p>
        </CardContent>
      </Card>
    </div>
  )
}
