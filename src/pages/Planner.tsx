import { useState } from 'react';
import { Plus, Target, LayoutGrid, List } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { GoalCard } from '@/components/planner/GoalCard';
import { GoalDialog } from '@/components/planner/GoalDialog';
import { DeleteConfirmDialog } from '@/components/planner/DeleteConfirmDialog';
import { KanbanBoard } from '@/components/planner/KanbanBoard';
import { useGoals, useCreateGoal, useUpdateGoal, useDeleteGoal, Goal } from '@/hooks/useGoals';

export default function Planner() {
  const [goalDialogOpen, setGoalDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<Goal | null>(null);
  const [activeTab, setActiveTab] = useState('list');

  const { data: goals = [], isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const handleCreateGoal = (data: { title: string; content?: string; due_date?: string; status?: string }) => {
    createGoal.mutate(data, {
      onSuccess: () => setGoalDialogOpen(false),
    });
  };

  const handleUpdateGoal = (data: { title: string; content?: string; due_date?: string; status?: string }) => {
    if (editingGoal) {
      updateGoal.mutate({ id: editingGoal.id, ...data }, {
        onSuccess: () => setEditingGoal(null),
      });
    }
  };

  const handleDeleteGoal = () => {
    if (deletingGoal) {
      deleteGoal.mutate(deletingGoal.id, {
        onSuccess: () => setDeletingGoal(null),
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Planner</h1>
          <p className="text-muted-foreground">Manage your yearly goals and monthly milestones</p>
        </div>
        <Button onClick={() => setGoalDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Goal
        </Button>
      </div>

      {/* View Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-[400px] grid-cols-2">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            List View
          </TabsTrigger>
          <TabsTrigger value="kanban" className="flex items-center gap-2">
            <LayoutGrid className="h-4 w-4" />
            Kanban Board
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="mt-6">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48 w-full" />
              ))}
            </div>
          ) : goals.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Target className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-lg font-medium">No goals yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Create your first goal to start tracking your progress
              </p>
              <Button className="mt-4" onClick={() => setGoalDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Goal
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {goals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  onEdit={() => setEditingGoal(goal)}
                  onDelete={() => setDeletingGoal(goal)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="kanban" className="mt-6">
          <KanbanBoard />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <GoalDialog
        open={goalDialogOpen}
        onOpenChange={setGoalDialogOpen}
        onSubmit={handleCreateGoal}
        loading={createGoal.isPending}
      />

      <GoalDialog
        open={!!editingGoal}
        onOpenChange={(open) => !open && setEditingGoal(null)}
        goal={editingGoal}
        onSubmit={handleUpdateGoal}
        loading={updateGoal.isPending}
      />

      <DeleteConfirmDialog
        open={!!deletingGoal}
        onOpenChange={(open) => !open && setDeletingGoal(null)}
        title="Delete Goal"
        description="Are you sure you want to delete this goal? All associated milestones and tasks will also be deleted. This action cannot be undone."
        onConfirm={handleDeleteGoal}
        loading={deleteGoal.isPending}
      />
    </div>
  );
}
