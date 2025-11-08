import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  const supabase = await createClient()

  try {
    const { data, error } = await supabase
      .from("scholarships")
      .select("*")
      .eq("is_active", true)
      .order("deadline", { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ scholarships: data })
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch scholarships" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const scholarship = await request.json()

  try {
    const { data, error } = await supabase.from("scholarships").insert(scholarship).select()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ scholarship: data[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create scholarship" }, { status: 500 })
  }
}
