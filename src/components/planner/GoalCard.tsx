import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, ChevronRight, MoreHorizontal, Pencil, Trash2, Plus, Calendar, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';
import { StatusBadge } from '@/components/ui/status-badge';
import { MilestoneCard } from './MilestoneCard';
import { MilestoneDialog } from './MilestoneDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import { Goal, useMilestones, useCreateMilestone, useUpdateMilestone, useDeleteMilestone, Milestone } from '@/hooks/useGoals';

interface GoalCardProps {
  goal: Goal;
  onEdit: () => void;
  onDelete: () => void;
}

export function GoalCard({ goal, onEdit, onDelete }: GoalCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null);
  const [deletingMilestone, setDeletingMilestone] = useState<Milestone | null>(null);

  const { data: milestones = [], isLoading } = useMilestones(goal.id);
  const createMilestone = useCreateMilestone();
  const updateMilestone = useUpdateMilestone();
  const deleteMilestone = useDeleteMilestone();

  const completedMilestones = milestones.filter((m) => m.status === 'DONE').length;
  const progress = milestones.length > 0 ? (completedMilestones / milestones.length) * 100 : 0;

  const handleCreateMilestone = (data: { goal_id: string; title: string; content?: string; due_date?: string; status?: string }) => {
    createMilestone.mutate(data, {
      onSuccess: () => setMilestoneDialogOpen(false),
    });
  };

  const handleUpdateMilestone = (data: { goal_id: string; title: string; content?: string; due_date?: string; status?: string }) => {
    if (editingMilestone) {
      updateMilestone.mutate({ id: editingMilestone.id, ...data }, {
        onSuccess: () => setEditingMilestone(null),
      });
    }
  };

  const handleDeleteMilestone = () => {
    if (deletingMilestone) {
      deleteMilestone.mutate(deletingMilestone.id, {
        onSuccess: () => setDeletingMilestone(null),
      });
    }
  };

  return (
    <>
      <Card className="animate-slide-up border-border transition-all hover:shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="mt-0.5 h-6 w-6 shrink-0"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{goal.title}</CardTitle>
                </div>
                <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                  <span>Year {goal.year}</span>
                  {goal.due_date && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>Due {format(new Date(goal.due_date), 'MMM d, yyyy')}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={goal.status} />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onEdit}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onDelete} className="text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {goal.content && (
            <p className="mb-4 text-sm text-muted-foreground">
              {goal.content}
            </p>
          )}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Milestones Progress</span>
              <span className="font-medium">{completedMilestones}/{milestones.length}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {expanded && (
            <div className="mt-4 space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-muted-foreground">Milestones</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setMilestoneDialogOpen(true)}
                >
                  <Plus className="mr-2 h-3 w-3" />
                  Add Milestone
                </Button>
              </div>
              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />
                  ))}
                </div>
              ) : milestones.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No milestones yet. Add one to get started.
                </p>
              ) : (
                <div className="grid gap-2">
                  {milestones.map((milestone) => (
                    <MilestoneCard
                      key={milestone.id}
                      milestone={milestone}
                      onEdit={() => setEditingMilestone(milestone)}
                      onDelete={() => setDeletingMilestone(milestone)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <MilestoneDialog
        open={milestoneDialogOpen}
        onOpenChange={setMilestoneDialogOpen}
        goalId={goal.id}
        onSubmit={handleCreateMilestone}
        loading={createMilestone.isPending}
      />

      <MilestoneDialog
        open={!!editingMilestone}
        onOpenChange={(open) => !open && setEditingMilestone(null)}
        milestone={editingMilestone}
        goalId={goal.id}
        onSubmit={handleUpdateMilestone}
        loading={updateMilestone.isPending}
      />

      <DeleteConfirmDialog
        open={!!deletingMilestone}
        onOpenChange={(open) => !open && setDeletingMilestone(null)}
        title="Delete Milestone"
        description="Are you sure you want to delete this milestone? All associated tasks will also be deleted. This action cannot be undone."
        onConfirm={handleDeleteMilestone}
        loading={deleteMilestone.isPending}
      />
    </>
  );
}
