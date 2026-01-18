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

// GET /api/feedback/:id - Get single feedback by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const validation = await validateAuth()

  if (validation.error) {
    return NextResponse.json({ error: validation.error }, { status: validation.status! })
  }

  const { user, supabase } = validation
  const { id } = await params

  const { data, error } = await supabase!.from("feedback").select("*").eq("id", id).eq("user_id", user!.id).single()

  if (error) {
    return NextResponse.json({ error: "Feedback not found" }, { status: 404 })
  }

  return NextResponse.json({ data })
}

// DELETE /api/feedback/:id - Delete feedback by ID
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const validation = await validateAuth()

  if (validation.error) {
    return NextResponse.json({ error: validation.error }, { status: validation.status! })
  }

  const { user, supabase } = validation
  const { id } = await params

  // First verify the feedback belongs to the user
  const { data: existing } = await supabase!.from("feedback").select("id").eq("id", id).eq("user_id", user!.id).single()

  if (!existing) {
    return NextResponse.json({ error: "Feedback not found or unauthorized" }, { status: 404 })
  }

  const { error } = await supabase!.from("feedback").delete().eq("id", id).eq("user_id", user!.id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ message: "Feedback deleted successfully" })
}
