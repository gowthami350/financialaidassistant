import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 400 })
    }

    // Get all scholarships
    const { data: scholarships, error: scholarsError } = await supabase
      .from("scholarships")
      .select("*")
      .eq("is_active", true)

    if (scholarsError) {
      return NextResponse.json({ error: scholarsError.message }, { status: 400 })
    }

    // Generate AI recommendations
    const prompt = `
    You are a financial aid expert. Based on the student profile below, identify the top 5 most relevant scholarships and explain why each one is a good fit.

    Student Profile:
    - Name: ${profile.full_name}
    - GPA: ${profile.gpa}
    - Major: ${profile.major}
    - Graduation Year: ${profile.graduation_year}
    - Household Income: $${profile.household_income}

    Available Scholarships:
    ${scholarships
      .map(
        (s) =>
          `- ${s.name} ($${s.amount}): ${s.description}. Eligibility: ${JSON.stringify(s.eligibility_requirements)}`,
      )
      .join("\n")}

    Please provide:
    1. Top 5 scholarship recommendations
    2. Match score (0-100) for each
    3. Brief reason for each recommendation

    Format your response as JSON with this structure:
    {
      "recommendations": [
        { "scholarship_name": "...", "match_score": 85, "reason": "..." }
      ]
    }
    `

    const { text } = await generateText({
      model: openai("gpt-4o-mini"),
      prompt,
      system: "You are a helpful financial aid advisor. Always respond with valid JSON.",
    })

    let recommendations
    try {
      recommendations = JSON.parse(text)
    } catch {
      recommendations = {
        recommendations: scholarships.slice(0, 5).map((s) => ({
          scholarship_name: s.name,
          match_score: 75,
          reason: "Matches your profile",
        })),
      }
    }

    // Save recommendations
    const { error: saveError } = await supabase.from("ai_recommendations").insert({
      user_id: user.id,
      recommended_scholarships: recommendations.recommendations.map(
        (r: any) => scholarships.find((s) => s.name === r.scholarship_name)?.id,
      ),
      match_scores: recommendations,
      reasoning: text,
    })

    if (saveError) {
      console.error("Save error:", saveError)
    }

    return NextResponse.json({ recommendations })
  } catch (error) {
    console.error("Error:", error)
    return NextResponse.json({ error: "Failed to generate recommendations" }, { status: 500 })
  }
}
