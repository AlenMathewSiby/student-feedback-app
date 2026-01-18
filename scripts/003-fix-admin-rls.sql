-- Fix infinite recursion in admin_users RLS policies
-- The issue is that checking admin_users from within admin_users policies creates recursion

-- Drop the problematic policies
DROP POLICY IF EXISTS "Admins can view admin list" ON admin_users;
DROP POLICY IF EXISTS "Admins can view all feedback" ON feedback;
DROP POLICY IF EXISTS "Admins can delete any feedback" ON feedback;

-- Create a security definer function to check admin status
-- This bypasses RLS and prevents recursion
CREATE OR REPLACE FUNCTION is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_users WHERE user_id = user_uuid
  );
$$;

-- Recreate admin_users policy using auth.uid() directly without subquery to admin_users
CREATE POLICY "Users can view their own admin status"
  ON admin_users FOR SELECT
  USING (auth.uid() = user_id);

-- Recreate feedback policies using the security definer function
CREATE POLICY "Admins can view all feedback"
  ON feedback FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete any feedback"
  ON feedback FOR DELETE
  USING (is_admin(auth.uid()));
