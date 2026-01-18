-- Add policy to allow users to delete their own feedback
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'feedback' 
    AND policyname = 'Users can delete own feedback'
  ) THEN
    CREATE POLICY "Users can delete own feedback" ON public.feedback
      FOR DELETE
      USING (auth.uid() = user_id);
  END IF;
END $$;
