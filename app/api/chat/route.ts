import { createClient } from "@/lib/supabase/server"
import { streamText } from "ai"
import { openai } from "@ai-sdk/openai"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return new Response("Unauthorized", { status: 401 })
  }

  const { messages } = await request.json()

  try {
    // Get user profile for context
    const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

    // Get user's applications for context
    const { data: applications } = await supabase.from("applications").select("*").eq("user_id", user.id)

    const systemPrompt = `You are a knowledgeable Financial Aid Assistant helping students navigate scholarships and financial aid. 
    
Student Information:
- Name: ${profile?.full_name || "Student"}
- GPA: ${profile?.gpa || "Not provided"}
- Major: ${profile?.major || "Not provided"}
- Graduation Year: ${profile?.graduation_year || "Not provided"}

Your responsibilities:
1. Help students understand scholarship requirements and eligibility
2. Guide them through application processes
3. Remind them of important deadlines
4. Provide tips for writing strong applications
5. Suggest relevant funding opportunities
6. Answer questions about financial aid programs

Be encouraging, supportive, and provide actionable advice. Always prioritize accuracy and completeness in your responses.`

    const result = await streamText({
      model: openai("gpt-4o-mini"),
      system: systemPrompt,
      messages,
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("Chat error:", error)
    return new Response("Internal Server Error", { status: 500 })
  }
}
