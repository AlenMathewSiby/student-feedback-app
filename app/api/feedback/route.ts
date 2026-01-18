import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"

async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Ignore errors in Server Components
        }
      },
    },
  })
}

async function validateAuth() {
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return { error: "Not authenticated", status: 401, supabase: null, user: null }
  }

  return { user, supabase, error: null, status: null }
}

// GET /api/feedback - Fetch all feedback for authenticated user
export async function GET(request: NextRequest) {
  const validation = await validateAuth()

  if (validation.error) {
    return NextResponse.json({ error: validation.error }, { status: validation.status! })
  }

  const { user, supabase } = validation

  const { data: feedbacks, error } = await supabase!
    .from("feedback")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ data: feedbacks })
}

// POST /api/feedback - Create new feedback
export async function POST(request: NextRequest) {
  const validation = await validateAuth()

  if (validation.error) {
    return NextResponse.json({ error: validation.error }, { status: validation.status! })
  }

  const { user, supabase } = validation

  try {
    const body = await request.json()
    const { rating, category, comment, would_recommend } = body

    // Server-side validation
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating must be between 1 and 5" }, { status: 400 })
    }

    const validCategories = ["Training", "Interview", "Platform", "Support", "Other"]
    if (!category || !validCategories.includes(category)) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 })
    }

    if (!comment || comment.trim().length < 10) {
      return NextResponse.json({ error: "Comment must be at least 10 characters" }, { status: 400 })
    }

    const { data, error } = await supabase!
      .from("feedback")
      .insert({
        user_id: user!.id,
        rating,
        category,
        comment: comment.trim(),
        would_recommend: would_recommend ?? null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data, message: "Feedback submitted successfully" }, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }
}
