import express from "express";
import supabase from "../supabaseClient.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

/**
 * POST /api/feedback
 * Submit new feedback (protected)
 */
router.post("/", authenticate, async (req, res) => {
  try {
    const { rating, category, comment, recommend } = req.body;

    // Basic validation
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Invalid rating" });
    }

    if (!category) {
      return res.status(400).json({ message: "Category is required" });
    }

    if (!comment || comment.trim().length < 20) {
      return res
        .status(400)
        .json({ message: "Comment must be at least 20 characters" });
    }

    const { error } = await supabase.from("feedback").insert({
      user_id: req.user.id,
      rating,
      category,
      comment: comment.trim(),
      would_recommend: recommend ?? null, // ✅ FIXED FIELD NAME
    });

    if (error) {
      console.error("Supabase insert error:", error);
      return res.status(500).json({ message: error.message });
    }

    return res.status(201).json({
      message: "Feedback submitted successfully",
    });
  } catch (err) {
    console.error("Submit feedback error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/feedback
 * Get all feedback for logged-in user (protected)
 */
router.get("/", authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("feedback")
      .select("*")
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase fetch error:", error);
      return res.status(500).json({ message: error.message });
    }

    return res.json(data);
  } catch (err) {
    console.error("Fetch feedback error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/feedback/:id
 * Delete feedback by ID (protected)
 */
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const feedbackId = req.params.id;

    const { error } = await supabase
      .from("feedback")
      .delete()
      .eq("id", feedbackId)
      .eq("user_id", req.user.id);

    if (error) {
      console.error("Supabase delete error:", error);
      return res.status(500).json({ message: error.message });
    }

    return res.json({ message: "Feedback deleted successfully" });
  } catch (err) {
    console.error("Delete feedback error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
