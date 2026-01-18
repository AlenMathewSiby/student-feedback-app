-- Create admin_users table to track which users are admins
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable RLS on admin_users
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can view the admin_users table
CREATE POLICY "Admins can view admin list"
  ON admin_users
  FOR SELECT
  USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Add policy to feedback table for admins to view all feedback
CREATE POLICY "Admins can view all feedback"
  ON feedback
  FOR SELECT
  USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );

-- Add policy to feedback table for admins to delete any feedback
CREATE POLICY "Admins can delete any feedback"
  ON feedback
  FOR DELETE
  USING (
    auth.uid() IN (SELECT user_id FROM admin_users)
  );
