import { createClient } from "@/lib/supabase/server"
import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

interface StudentProfile {
  id: string
  gpa: number
  major: string
  graduation_year: number
  household_income: number
}

export async function analyzeScholarshipFit(scholarship: any, profile: StudentProfile) {
  const prompt = `
  Analyze how well this scholarship fits this student:
  
  Scholarship: ${scholarship.name}
  Description: ${scholarship.description}
  Requirements: ${JSON.stringify(scholarship.eligibility_requirements)}
  Amount: $${scholarship.amount}
  Deadline: ${scholarship.deadline}
  
  Student Profile:
  - GPA: ${profile.gpa}
  - Major: ${profile.major}
  - Graduation Year: ${profile.graduation_year}
  - Household Income: $${profile.household_income}
  
  Provide:
  1. Match score (0-100)
  2. Key qualifications the student meets
  3. Potential challenges
  4. Specific tips for the application
  
  Format as JSON.
  `

  const { text } = await generateText({
    model: openai("gpt-4o-mini"),
    prompt,
  })

  try {
    return JSON.parse(text)
  } catch {
    return {
      match_score: 75,
      strengths: ["Profile matches general requirements"],
      challenges: ["Review eligibility carefully"],
      tips: ["Submit application early"],
    }
  }
}

export async function generateDeadlineReminders(userId: string, scholarships: any[]) {
  const supabase = await createClient()

  const upcomingScholarships = scholarships.filter((s) => {
    const deadline = new Date(s.deadline)
    const today = new Date()
    const daysUntil = Math.floor((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysUntil >= 0 && daysUntil <= 14
  })

  for (const scholarship of upcomingScholarships) {
    const deadline = new Date(scholarship.deadline)
    const today = new Date()
    const daysUntil = Math.floor((deadline.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    let reminderType = "one_week"
    if (daysUntil <= 1) reminderType = "one_day"
    else if (daysUntil <= 3) reminderType = "three_days"

    // Check if reminder already sent
    const { data: existingReminder } = await supabase
      .from("reminders")
      .select("id")
      .eq("user_id", userId)
      .eq("scholarship_id", scholarship.id)
      .eq("reminder_type", reminderType)
      .single()

    if (!existingReminder) {
      await supabase.from("reminders").insert({
        user_id: userId,
        scholarship_id: scholarship.id,
        reminder_type: reminderType,
        sent_at: new Date().toISOString(),
      })
    }
  }

  return upcomingScholarships
}

export async function identifyMatchingScholarships(profile: StudentProfile, scholarships: any[]) {
  const matches = await Promise.all(
    scholarships.map(async (scholarship) => {
      const analysis = await analyzeScholarshipFit(scholarship, profile)
      return {
        scholarship,
        ...analysis,
      }
    }),
  )

  return matches.sort((a, b) => (b.match_score || 0) - (a.match_score || 0))
}
