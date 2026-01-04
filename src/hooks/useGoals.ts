import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  content: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  due_date: string | null;
  year: number;
  created_at: string;
  updated_at: string;
}

export interface Milestone {
  id: string;
  goal_id: string;
  title: string;
  content: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  due_date: string | null;
  month: number;
  year: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  milestone_id: string;
  title: string;
  content: string | null;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  priority: number;
  due_date: string | null;
  start_time: string | null;
  end_time: string | null;
  duration: number | null;
  all_day: boolean | null;
  recurrence_pattern: string | null;
  recurrence_rule: string | null;
  recurrence_end_date: string | null;
  parent_task_id: string | null;
  instance_date: string | null;
  calendar_color: string | null;
  reminder_minutes: number | null;
  linked_note_id: string | null;
  created_at: string;
  updated_at: string;
}

export function useGoals() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['goals', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('goals')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Goal[];
    },
    enabled: !!user?.id,
  });
}

export function useMilestones(goalId?: string) {
  return useQuery({
    queryKey: ['milestones', goalId],
    queryFn: async () => {
      if (!goalId) return [];
      
      const { data, error } = await supabase
        .from('milestones')
        .select('*')
        .eq('goal_id', goalId)
        .order('month', { ascending: true });

      if (error) throw error;
      return data as Milestone[];
    },
    enabled: !!goalId,
  });
}

export function useAllMilestones() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['all-milestones', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('milestones')
        .select('*, goals!inner(user_id)')
        .eq('goals.user_id', user.id);

      if (error) throw error;
      return data as (Milestone & { goals: { user_id: string } })[];
    },
    enabled: !!user?.id,
  });
}

export function useTasks(milestoneId?: string) {
  return useQuery({
    queryKey: ['tasks', milestoneId],
    queryFn: async () => {
      if (!milestoneId) return [];
      
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('milestone_id', milestoneId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Task[];
    },
    enabled: !!milestoneId,
  });
}

export function useAllTasks() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['all-tasks', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('tasks')
        .select('*, milestones!inner(goal_id, goals!inner(user_id))');

      if (error) throw error;
      return data as (Task & { milestones: { goal_id: string; goals: { user_id: string } } })[];
    },
    enabled: !!user?.id,
  });
}

export function useCreateGoal() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: { title: string; content?: string; due_date?: string; status?: string }) => {
      if (!user?.id) throw new Error('Not authenticated');

      const year = data.due_date ? new Date(data.due_date).getFullYear() : new Date().getFullYear();

      const { data: goal, error } = await supabase
        .from('goals')
        .insert({
          user_id: user.id,
          title: data.title,
          content: data.content || null,
          due_date: data.due_date || null,
          status: (data.status as 'TODO' | 'IN_PROGRESS' | 'DONE') || 'TODO',
          year,
        })
        .select()
        .single();

      if (error) throw error;
      return goal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Goal created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create goal: ' + error.message);
    },
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; title?: string; content?: string; due_date?: string; status?: string }) => {
      const updateData: Record<string, unknown> = { ...data };
      if (data.due_date) {
        updateData.year = new Date(data.due_date).getFullYear();
      }

      const { data: goal, error } = await supabase
        .from('goals')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return goal;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      toast.success('Goal updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update goal: ' + error.message);
    },
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['goals'] });
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Goal deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete goal: ' + error.message);
    },
  });
}

export function useCreateMilestone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { goal_id: string; title: string; content?: string; due_date?: string; status?: string }) => {
      const dueDate = data.due_date ? new Date(data.due_date) : new Date();
      const month = dueDate.getMonth() + 1;
      const year = dueDate.getFullYear();

      const { data: milestone, error } = await supabase
        .from('milestones')
        .insert({
          goal_id: data.goal_id,
          title: data.title,
          content: data.content || null,
          due_date: data.due_date || null,
          status: (data.status as 'TODO' | 'IN_PROGRESS' | 'DONE') || 'TODO',
          month,
          year,
        })
        .select()
        .single();

      if (error) throw error;
      return milestone;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['all-milestones'] });
      toast.success('Milestone created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create milestone: ' + error.message);
    },
  });
}

export function useUpdateMilestone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: { id: string; title?: string; content?: string; due_date?: string; status?: string }) => {
      const updateData: Record<string, unknown> = { ...data };
      if (data.due_date) {
        const dueDate = new Date(data.due_date);
        updateData.month = dueDate.getMonth() + 1;
        updateData.year = dueDate.getFullYear();
      }

      const { data: milestone, error } = await supabase
        .from('milestones')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return milestone;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['all-milestones'] });
      toast.success('Milestone updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update milestone: ' + error.message);
    },
  });
}

export function useDeleteMilestone() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('milestones')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['milestones'] });
      queryClient.invalidateQueries({ queryKey: ['all-milestones'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Milestone deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete milestone: ' + error.message);
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      milestone_id: string;
      title: string;
      content?: string;
      priority?: number;
      due_date?: string;
      status?: string;
      start_time?: string;
      end_time?: string;
      duration?: number;
      all_day?: boolean;
      recurrence_pattern?: string;
      recurrence_rule?: string;
      recurrence_end_date?: string;
      calendar_color?: string;
    }) => {
      const { data: task, error } = await supabase
        .from('tasks')
        .insert({
          milestone_id: data.milestone_id,
          title: data.title,
          content: data.content || null,
          priority: data.priority ?? 0,
          due_date: data.due_date || null,
          status: (data.status as 'TODO' | 'IN_PROGRESS' | 'DONE') || 'TODO',
          start_time: data.start_time || null,
          end_time: data.end_time || null,
          duration: data.duration || null,
          all_day: data.all_day || false,
          recurrence_pattern: data.recurrence_pattern || null,
          recurrence_rule: data.recurrence_rule || null,
          recurrence_end_date: data.recurrence_end_date || null,
          calendar_color: data.calendar_color || null,
        })
        .select()
        .single();

      if (error) throw error;
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] });
      toast.success('Task created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create task: ' + error.message);
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }: {
      id: string;
      title?: string;
      content?: string;
      priority?: number;
      due_date?: string;
      status?: string;
      start_time?: string;
      end_time?: string;
      duration?: number;
      all_day?: boolean;
      recurrence_pattern?: string;
      recurrence_rule?: string;
      recurrence_end_date?: string;
      calendar_color?: string;
    }) => {
      const { data: task, error } = await supabase
        .from('tasks')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return task;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] });
      toast.success('Task updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update task: ' + error.message);
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] });
      toast.success('Task deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete task: ' + error.message);
    },
  });
}
