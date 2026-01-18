import { createBrowserSupabaseClient } from "@/lib/supabase/client"

const API_BASE = "/api"

async function getAuthToken(): Promise<string | null> {
  const supabase = createBrowserSupabaseClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()
  return session?.access_token ?? null
}

async function fetchWithAuth(url: string, options: RequestInit = {}) {
  const token = await getAuthToken()

  if (!token) {
    throw new Error("Not authenticated")
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || "Request failed")
  }

  return data
}

// Feedback API functions
export const feedbackApi = {
  // GET all user's feedback
  getAll: () => fetchWithAuth("/feedback"),

  // GET single feedback
  getById: (id: string) => fetchWithAuth(`/feedback/${id}`),

  // POST create feedback
  create: (feedback: {
    rating: number
    category: string
    comment: string
    would_recommend?: boolean | null
  }) =>
    fetchWithAuth("/feedback", {
      method: "POST",
      body: JSON.stringify(feedback),
    }),

  // DELETE feedback
  delete: (id: string) =>
    fetchWithAuth(`/feedback/${id}`, {
      method: "DELETE",
    }),
}
