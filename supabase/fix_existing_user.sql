-- =====================================================
-- FIX RLS FOR MILESTONES AND TASKS TABLES
-- Run this in Supabase SQL Editor
-- =====================================================

-- ==================== MILESTONES ====================
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view milestones" ON milestones;
DROP POLICY IF EXISTS "Users can insert milestones" ON milestones;
DROP POLICY IF EXISTS "Users can update milestones" ON milestones;
DROP POLICY IF EXISTS "Users can delete milestones" ON milestones;

-- Ensure RLS is enabled
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

-- Recreate with authenticated role
CREATE POLICY "Users can view milestones" 
  ON milestones FOR SELECT 
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM goals 
    WHERE goals.id = milestones.goal_id 
    AND goals.user_id = (select auth.uid())
  ));

CREATE POLICY "Users can insert milestones" 
  ON milestones FOR INSERT 
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM goals 
    WHERE goals.id = milestones.goal_id 
    AND goals.user_id = (select auth.uid())
  ));

CREATE POLICY "Users can update milestones" 
  ON milestones FOR UPDATE 
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM goals 
    WHERE goals.id = milestones.goal_id 
    AND goals.user_id = (select auth.uid())
  ));

CREATE POLICY "Users can delete milestones" 
  ON milestones FOR DELETE 
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM goals 
    WHERE goals.id = milestones.goal_id 
    AND goals.user_id = (select auth.uid())
  ));

-- ==================== TASKS ====================
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view tasks" ON tasks;
DROP POLICY IF EXISTS "Users can insert tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete tasks" ON tasks;

-- Ensure RLS is enabled
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Recreate with authenticated role
CREATE POLICY "Users can view tasks" 
  ON tasks FOR SELECT 
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM milestones m 
    JOIN goals g ON m.goal_id = g.id 
    WHERE m.id = tasks.milestone_id 
    AND g.user_id = (select auth.uid())
  ));

CREATE POLICY "Users can insert tasks" 
  ON tasks FOR INSERT 
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM milestones m 
    JOIN goals g ON m.goal_id = g.id 
    WHERE m.id = tasks.milestone_id 
    AND g.user_id = (select auth.uid())
  ));

CREATE POLICY "Users can update tasks" 
  ON tasks FOR UPDATE 
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM milestones m 
    JOIN goals g ON m.goal_id = g.id 
    WHERE m.id = tasks.milestone_id 
    AND g.user_id = (select auth.uid())
  ));

CREATE POLICY "Users can delete tasks" 
  ON tasks FOR DELETE 
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM milestones m 
    JOIN goals g ON m.goal_id = g.id 
    WHERE m.id = tasks.milestone_id 
    AND g.user_id = (select auth.uid())
  ));

-- ==================== VERIFY ====================
SELECT tablename, policyname, roles, cmd 
FROM pg_policies 
WHERE tablename IN ('milestones', 'tasks')
ORDER BY tablename, cmd;
