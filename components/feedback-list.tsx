"use client"

import useSWR from "swr"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MessageSquare, Star, ThumbsUp, ThumbsDown, Loader2 } from "lucide-react"
import { DeleteFeedbackDialog } from "@/components/delete-feedback-dialog"
import { feedbackApi } from "@/lib/api-client"

interface Feedback {
  id: string
  rating: number
  category: string
  comment: string
  would_recommend: boolean | null
  created_at: string
}

const fetcher = async () => {
  const response = await feedbackApi.getAll()
  return response.data
}

export function FeedbackList() {
  const { data: feedbacks, error, isLoading, mutate } = useSWR<Feedback[]>("feedback-list", fetcher)

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6 text-center py-12">
          <Loader2 className="h-8 w-8 mx-auto text-muted-foreground animate-spin mb-4" />
          <p className="text-muted-foreground">Loading your feedback...</p>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">Error loading feedback. Please try again.</p>
        </CardContent>
      </Card>
    )
  }

  if (!feedbacks || feedbacks.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-center py-12">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium">No feedback yet</h3>
          <p className="text-muted-foreground mt-1 mb-4">Start by submitting your first feedback.</p>
          <Button asChild>
            <Link href="/feedback/new">Submit Feedback</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  const handleDeleteOptimistic = async (feedbackId: string) => {
    // Optimistically update the UI
    mutate(
      feedbacks.filter((f) => f.id !== feedbackId),
      false,
    )
  }

  return (
    <div className="space-y-4">
      {feedbacks.map((feedback: Feedback) => (
        <Card key={feedback.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{feedback.category}</Badge>
                  {feedback.would_recommend !== null && (
                    <Badge variant={feedback.would_recommend ? "default" : "outline"} className="gap-1">
                      {feedback.would_recommend ? (
                        <>
                          <ThumbsUp className="h-3 w-3" />
                          Would Recommend
                        </>
                      ) : (
                        <>
                          <ThumbsDown className="h-3 w-3" />
                          Would Not Recommend
                        </>
                      )}
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  {new Date(feedback.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <Star
                      key={value}
                      className={`h-4 w-4 ${
                        value <= feedback.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>
                <DeleteFeedbackDialog feedbackId={feedback.id} onDeleteOptimistic={handleDeleteOptimistic} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-foreground whitespace-pre-wrap">{feedback.comment}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
