"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"

export function ProfileForm() {
  const [formData, setFormData] = useState({
    full_name: "",
    gpa: "",
    major: "",
    graduation_year: new Date().getFullYear() + 1,
    household_income: "",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const response = await fetch("/api/profile")
      if (!response.ok) throw new Error("Failed to fetch profile")
      const data = await response.json()
      setFormData({
        full_name: data.profile.full_name || "",
        gpa: data.profile.gpa || "",
        major: data.profile.major || "",
        graduation_year: data.profile.graduation_year || new Date().getFullYear() + 1,
        household_income: data.profile.household_income || "",
      })
    } catch (error) {
      console.error("Failed to fetch profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage("")

    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          gpa: formData.gpa ? Number.parseFloat(formData.gpa) : null,
          graduation_year: Number.parseInt(formData.graduation_year as any),
          household_income: formData.household_income ? Number.parseFloat(formData.household_income) : null,
        }),
      })

      if (!response.ok) throw new Error("Failed to update profile")

      setMessage("Profile updated successfully!")
      setTimeout(() => setMessage(""), 3000)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Spinner />
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Profile</CardTitle>
        <CardDescription>Update your information for better scholarship matches</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {message && (
            <Alert variant={message.includes("success") ? "default" : "destructive"}>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <label htmlFor="full_name" className="text-sm font-medium">
              Full Name
            </label>
            <Input
              id="full_name"
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              disabled={saving}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="gpa" className="text-sm font-medium">
                GPA
              </label>
              <Input
                id="gpa"
                name="gpa"
                type="number"
                step="0.01"
                min="0"
                max="4"
                placeholder="3.8"
                value={formData.gpa}
                onChange={handleChange}
                disabled={saving}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="major" className="text-sm font-medium">
                Major
              </label>
              <Input
                id="major"
                name="major"
                placeholder="Computer Science"
                value={formData.major}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="graduation_year" className="text-sm font-medium">
                Graduation Year
              </label>
              <Select
                value={formData.graduation_year?.toString()}
                onValueChange={(value) => setFormData({ ...formData, graduation_year: Number.parseInt(value) })}
                disabled={saving}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[0, 1, 2, 3, 4].map((offset) => {
                    const year = new Date().getFullYear() + offset
                    return (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label htmlFor="household_income" className="text-sm font-medium">
                Household Income ($)
              </label>
              <Input
                id="household_income"
                name="household_income"
                type="number"
                step="1000"
                placeholder="75000"
                value={formData.household_income}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
