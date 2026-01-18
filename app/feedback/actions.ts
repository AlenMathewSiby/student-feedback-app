"use server";

import { createServerSupabaseClient } from "@/lib/supabase/server";

const BACKEND_URL = "http://localhost:5000";

export async function submitFeedback(formData: FormData) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { error: "You must be logged in to submit feedback" };
  }

  const rating = Number(formData.get("rating"));
  const category = formData.get("category") as string;
  const comment = formData.get("comment") as string;
  const wouldRecommend = formData.get("wouldRecommend") === "yes";

  // Validation
  if (!rating || rating < 1 || rating > 5) {
    return { error: "Please select a valid rating (1–5)" };
  }
  if (!category) {
    return { error: "Please select a category" };
  }
  if (!comment || comment.trim().length < 20) {
    return { error: "Comment must be at least 20 characters" };
  }

  let response;
  try {
    response = await fetch(`${BACKEND_URL}/api/feedback`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        rating,
        category,
        comment: comment.trim(),
        recommend: wouldRecommend,
      }),
    });
  } catch {
    return { error: "Backend server is not reachable" };
  }

  if (!response.ok) {
    const text = await response.text();
    return { error: `Backend error: ${text}` };
  }

  return { success: true };
}

export async function deleteFeedback(feedbackId: string) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { error: "You must be logged in to delete feedback" };
  }

  let response;
  try {
    response = await fetch(`${BACKEND_URL}/api/feedback/${feedbackId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });
  } catch {
    return { error: "Backend server is not reachable" };
  }

  if (!response.ok) {
    const text = await response.text();
    return { error: `Backend error: ${text}` };
  }

  return { success: true };
}
