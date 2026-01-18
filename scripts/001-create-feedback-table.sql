-- Create feedback table for storing student feedback submissions
CREATE TABLE IF NOT EXISTS feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  category TEXT NOT NULL CHECK (category IN ('Training', 'Interview', 'Platform', 'Support', 'Other')),
  comment TEXT NOT NULL CHECK (char_length(comment) >= 20 AND char_length(comment) <= 300),
  would_recommend BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster user-specific queries
CREATE INDEX idx_feedback_user_id ON feedback(user_id);
CREATE INDEX idx_feedback_created_at ON feedback(created_at DESC);

-- Enable Row Level Security
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users can only view their own feedback
CREATE POLICY "Users can view own feedback"
  ON feedback
  FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Users can only insert their own feedback
CREATE POLICY "Users can insert own feedback"
  ON feedback
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- RLS Policy: Users can only update their own feedback
CREATE POLICY "Users can update own feedback"
  ON feedback
  FOR UPDATE
  USING (auth.uid() = user_id);

-- RLS Policy: Users can only delete their own feedback
CREATE POLICY "Users can delete own feedback"
  ON feedback
  FOR DELETE
  USING (auth.uid() = user_id);
