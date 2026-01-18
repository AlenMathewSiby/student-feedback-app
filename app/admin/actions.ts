"use server"

import { createServerSupabaseClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function deleteFeedback(feedbackId: string) {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: "Unauthorized" }
  }

  // Check if user is admin
  const { data: adminCheck } = await supabase.from("admin_users").select("id").eq("user_id", user.id).single()

  if (!adminCheck) {
    return { error: "Admin access required" }
  }

  const { error } = await supabase.from("feedback").delete().eq("id", feedbackId)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/admin")
  return { success: true }
}
