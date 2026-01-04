import { useState } from 'react';
import { format } from 'date-fns';
import { MoreHorizontal, Pencil, Trash2, Calendar, Plus, ChevronDown, ChevronRight } from 'lucide-react';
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
import { Milestone, useTasks, useCreateTask, useUpdateTask, useDeleteTask, Task } from '@/hooks/useGoals';
import { TaskCard } from './TaskCard';
import { TaskDialog } from './TaskDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface MilestoneCardProps {
  milestone: Milestone;
  onEdit: () => void;
  onDelete: () => void;
}

export function MilestoneCard({ milestone, onEdit, onDelete }: MilestoneCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const { data: tasks = [], isLoading } = useTasks(milestone.id);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const completedTasks = tasks.filter((t) => t.status === 'DONE').length;
  const progress = tasks.length > 0 ? (completedTasks / tasks.length) * 100 : 0;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleCreateTask = (data: any) => {
    createTask.mutate(data, {
      onSuccess: () => setTaskDialogOpen(false),
    });
  };

  const handleUpdateTask = (data: any) => {
    updateTask.mutate(data, {
      onSuccess: () => setEditingTask(null),
    });
  };

  const handleDeleteTask = () => {
    if (deletingTask) {
      deleteTask.mutate(deletingTask.id, {
        onSuccess: () => setDeletingTask(null),
      });
    }
  };

  const handleMarkTaskDone = (task: Task) => {
    updateTask.mutate({
      id: task.id,
      status: 'DONE',
    });
  };

  return (
    <>
      <Card className="animate-slide-up border-border/50 bg-card/50 transition-all hover:border-border hover:shadow-md">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2 flex-1">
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
                <CardTitle className="text-base font-medium">{milestone.title}</CardTitle>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{monthNames[milestone.month - 1]} {milestone.year}</span>
                  {milestone.due_date && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{format(new Date(milestone.due_date), 'MMM d')}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={milestone.status} />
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
          {milestone.content && (
            <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
              {milestone.content}
            </p>
          )}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Tasks</span>
              <span>{completedTasks}/{tasks.length}</span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>

          {expanded && (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <h5 className="text-sm font-medium text-muted-foreground">Tasks</h5>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTaskDialogOpen(true)}
                >
                  <Plus className="mr-2 h-3 w-3" />
                  Add Task
                </Button>
              </div>
              {isLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
                  ))}
                </div>
              ) : tasks.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No tasks yet. Add one to get started.
                </p>
              ) : (
                <div className="space-y-2">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onEdit={() => setEditingTask(task)}
                      onDelete={() => setDeletingTask(task)}
                      onMarkDone={() => handleMarkTaskDone(task)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        milestoneId={milestone.id}
        onSubmit={handleCreateTask}
        loading={createTask.isPending}
      />

      <TaskDialog
        open={!!editingTask}
        onOpenChange={(open) => !open && setEditingTask(null)}
        task={editingTask}
        milestoneId={milestone.id}
        onSubmit={handleUpdateTask}
        loading={updateTask.isPending}
      />

      <DeleteConfirmDialog
        open={!!deletingTask}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        onConfirm={handleDeleteTask}
        loading={deleteTask.isPending}
      />
    </>
  );
}
