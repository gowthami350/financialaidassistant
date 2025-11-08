import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { email, password, full_name } = await request.json()

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 })
  }

  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters long" }, { status: 400 })
  }

  // Store in dev_users table instead of Supabase auth
  const supabase = await createClient()

  try {
    const { data: existingUser } = await supabase.from("dev_users").select("*").eq("email", email).maybeSingle()

    if (existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 })
    }

    const { data: newUser, error: insertError } = await supabase
      .from("dev_users")
      .insert({
        email,
        password: password,
        full_name: full_name || email.split("@")[0],
      })
      .select()
      .single()

    if (insertError) {
      console.error("[v0] Dev user creation error:", insertError.message)
      return NextResponse.json({ error: "Failed to create account" }, { status: 400 })
    }

    // Create corresponding profile
    const { error: profileError } = await supabase.from("profiles").insert({
      id: newUser.id,
      email,
      full_name: full_name || email.split("@")[0],
      gpa: 3.5,
      major: "Computer Science",
      graduation_year: 2026,
      household_income: 75000,
    })

    if (profileError && !profileError.message.includes("duplicate")) {
      console.error("[v0] Profile creation error:", profileError.message)
      // Continue anyway - user account was created
    }

    return NextResponse.json(
      {
        message: "Sign up successful! You can now log in.",
        user: {
          id: newUser.id,
          email: newUser.email,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Sign up exception:", error)
    return NextResponse.json({ error: "An error occurred during sign up" }, { status: 500 })
  }
}
