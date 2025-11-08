import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  const { email, password } = await request.json()

  if (!email || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 })
  }

  const supabase = await createClient()

  try {
    const { data: devUsers, error: devError } = await supabase
      .from("dev_users")
      .select("*")
      .eq("email", email)
      .eq("password", password)

    if (devError) {
      console.error("[v0] Dev user query error:", devError.message)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })
    }

    const devUser = devUsers && devUsers.length > 0 ? devUsers[0] : null

    if (!devUser) {
      console.log("[v0] No user found with email:", email)
      return NextResponse.json({ error: "Invalid email or password. Please try again." }, { status: 401 })
    }

    const { data: profile } = await supabase.from("profiles").select("*").eq("email", email).maybeSingle()

    const cookieStore = await cookies()
    cookieStore.set("dev_user_id", devUser.id)
    cookieStore.set("dev_user_email", email)
    cookieStore.set("dev_user_name", devUser.full_name || email)

    console.log("[v0] Dev user signed in successfully:", email)

    return NextResponse.json({
      success: true,
      user: {
        id: devUser.id,
        email: devUser.email,
        full_name: devUser.full_name,
      },
      profile: profile || {
        id: devUser.id,
        email: devUser.email,
        full_name: devUser.full_name,
      },
    })
  } catch (error) {
    console.error("[v0] Sign in exception:", error)
    return NextResponse.json({ error: "An error occurred during sign in" }, { status: 500 })
  }
}
