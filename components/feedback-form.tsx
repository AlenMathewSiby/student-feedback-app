"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { submitFeedback } from "@/app/feedback/actions";
import { Button } from "@/components/ui/button";

export function FeedbackForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const result = await submitFeedback(formData);

    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }

    if (result?.success) {
      router.push("/feedback/history?success=true");
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {/* Rating */}
      <div>
        <label className="block text-sm font-medium mb-1">Rating</label>
        <select name="rating" required className="w-full border rounded p-2">
          <option value="">Select rating</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
        </select>
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium mb-1">Category</label>
        <select name="category" required className="w-full border rounded p-2">
          <option value="">Select category</option>
          <option value="Training">Training</option>
          <option value="Interview">Interview</option>
          <option value="Platform">Platform</option>
          <option value="Support">Support</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Comment */}
      <div>
        <label className="block text-sm font-medium mb-1">Comment</label>
        <textarea
          name="comment"
          required
          minLength={20}
          className="w-full border rounded p-2"
        />
      </div>

      {/* Recommend */}
      <div>
        <label className="block text-sm font-medium mb-1">
          Would you recommend us?
        </label>
        <select name="wouldRecommend" className="w-full border rounded p-2">
          <option value="">Select</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={loading}>
        {loading ? "Submitting..." : "Submit Feedback"}
      </Button>
    </form>
  );
}
