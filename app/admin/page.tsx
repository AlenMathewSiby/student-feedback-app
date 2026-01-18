import { getSupabaseServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Star, ThumbsUp, ThumbsDown, ArrowLeft, Users, MessageSquare, TrendingUp } from "lucide-react"
import Link from "next/link"
import { DeleteFeedbackButton } from "@/components/delete-feedback-button"

interface Feedback {
  id: string
  rating: number
  category: string
  comment: string
  would_recommend: boolean | null
  created_at: string
  user_id: string
}

export default async function AdminPage() {
  const supabase = await getSupabaseServerClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Check if user is admin
  const { data: adminCheck } = await supabase.from("admin_users").select("id").eq("user_id", user.id).single()

  if (!adminCheck) {
    redirect("/dashboard")
  }

  // Fetch all feedback (admin can see all)
  const { data: allFeedback, error } = await supabase
    .from("feedback")
    .select("*")
    .order("created_at", { ascending: false })

  const feedback: Feedback[] = allFeedback || []

  // Calculate stats
  const totalFeedback = feedback.length
  const avgRating =
    totalFeedback > 0 ? (feedback.reduce((sum, f) => sum + f.rating, 0) / totalFeedback).toFixed(1) : "0"
  const recommendCount = feedback.filter((f) => f.would_recommend === true).length
  const recommendPercentage =
    totalFeedback > 0
      ? Math.round((recommendCount / feedback.filter((f) => f.would_recommend !== null).length) * 100) || 0
      : 0

  // Category breakdown
  const categoryStats = feedback.reduce(
    (acc, f) => {
      acc[f.category] = (acc[f.category] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-sm text-muted-foreground">Manage all feedback submissions</p>
            </div>
          </div>
          <Badge variant="secondary" className="bg-amber-100 text-amber-800">
            Admin
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalFeedback}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgRating}/5</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Would Recommend</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{recommendPercentage}%</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unique Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{new Set(feedback.map((f) => f.user_id)).size}</div>
            </CardContent>
          </Card>
        </div>

        {/* Category Breakdown */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Feedback by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {Object.entries(categoryStats).map(([category, count]) => (
                <Badge key={category} variant="outline" className="text-sm py-1 px-3">
                  {category}: {count}
                </Badge>
              ))}
              {Object.keys(categoryStats).length === 0 && <p className="text-muted-foreground">No feedback yet</p>}
            </div>
          </CardContent>
        </Card>

        {/* All Feedback */}
        <Card>
          <CardHeader>
            <CardTitle>All Feedback Submissions</CardTitle>
            <CardDescription>View and manage all user feedback</CardDescription>
          </CardHeader>
          <CardContent>
            {feedback.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No feedback submissions yet.</p>
            ) : (
              <div className="space-y-4">
                {feedback.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`h-4 w-4 ${
                                  star <= item.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"
                                }`}
                              />
                            ))}
                          </div>
                          <Badge variant="secondary">{item.category}</Badge>
                          {item.would_recommend !== null && (
                            <div className="flex items-center gap-1 text-sm">
                              {item.would_recommend ? (
                                <>
                                  <ThumbsUp className="h-3 w-3 text-green-600" />
                                  <span className="text-green-600">Recommends</span>
                                </>
                              ) : (
                                <>
                                  <ThumbsDown className="h-3 w-3 text-red-600" />
                                  <span className="text-red-600">Does not recommend</span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-foreground mb-2">{item.comment}</p>
                        <p className="text-xs text-muted-foreground">
                          User ID: {item.user_id.slice(0, 8)}... | {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>
                      <DeleteFeedbackButton feedbackId={item.id} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
