"use client"

import { SignUpForm } from "@/components/auth/sign-up-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function SignUpPage() {
  const handleClearRateLimit = () => {
    localStorage.removeItem("sign_up_rate_limit")
    localStorage.removeItem("last_signup_attempt")
    alert("Rate limit cleared! You can now try signing up again.")
    window.location.reload()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
              FA
            </div>
          </div>
          <h1 className="text-2xl font-bold">Financial Aid Assistant</h1>
          <p className="text-muted-foreground">Create your account to get started</p>
        </div>
        <SignUpForm />
        <Button variant="outline" onClick={handleClearRateLimit} className="w-full bg-transparent">
          Clear Rate Limit (if stuck)
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/" className="text-primary hover:underline">
            Back to home
          </Link>
        </p>
      </div>
    </div>
  )
}
