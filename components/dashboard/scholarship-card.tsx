"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"

interface ScholarshipCardProps {
  scholarship: any
  matchScore?: number
  isApplied?: boolean
}

export function ScholarshipCard({ scholarship, matchScore, isApplied }: ScholarshipCardProps) {
  const daysUntilDeadline = Math.ceil(
    (new Date(scholarship.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
  )

  const urgencyColor =
    daysUntilDeadline <= 7 ? "text-destructive" : daysUntilDeadline <= 14 ? "text-accent" : "text-muted-foreground"

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle>{scholarship.name}</CardTitle>
            <CardDescription>{scholarship.organization}</CardDescription>
          </div>
          <Badge variant="outline">${scholarship.amount.toLocaleString()}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{scholarship.description}</p>

        {matchScore !== undefined && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">Match Score</span>
              <span className="font-bold text-primary">{matchScore}%</span>
            </div>
            <Progress value={matchScore} className="h-2" />
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Deadline:</span>
          <span className={`font-medium ${urgencyColor}`}>
            {new Date(scholarship.deadline).toLocaleDateString()} ({daysUntilDeadline} days)
          </span>
        </div>

        <div className="flex gap-2 pt-2">
          {isApplied ? (
            <Badge variant="secondary">Applied</Badge>
          ) : (
            <Link href={`/dashboard/scholarships/${scholarship.id}`} className="w-full">
              <Button size="sm" className="w-full">
                View Details
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
