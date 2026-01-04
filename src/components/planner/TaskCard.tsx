import { format } from 'date-fns';
import { MoreHorizontal, Pencil, Trash2, Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { StatusBadge } from '@/components/ui/status-badge';
import { Task } from '@/hooks/useGoals';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onMarkDone: () => void;
}

const priorityConfig = {
  0: { label: 'Low', className: 'bg-blue-500/20 text-blue-500 border-blue-500/30' },
  1: { label: 'Medium', className: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30' },
  2: { label: 'High', className: 'bg-orange-500/20 text-orange-500 border-orange-500/30' },
  3: { label: 'Urgent', className: 'bg-red-500/20 text-red-500 border-red-500/30' },
};

export function TaskCard({ task, onEdit, onDelete, onMarkDone }: TaskCardProps) {
  const priorityInfo = priorityConfig[task.priority as keyof typeof priorityConfig];

  return (
    <Card className="animate-slide-up border-border/40 bg-card/50 transition-all hover:border-border hover:shadow-sm">
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-sm font-medium truncate">{task.title}</h4>
              {task.status !== 'DONE' && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 shrink-0"
                  onClick={onMarkDone}
                >
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <StatusBadge status={task.status} className="text-xs px-1.5 py-0" />
              <span
                className={cn(
                  'inline-flex items-center rounded-full border px-1.5 py-0 text-xs',
                  priorityInfo.className
                )}
              >
                {priorityInfo.label}
              </span>
              {task.due_date && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>{format(new Date(task.due_date), 'MMM d')}</span>
                </div>
              )}
              {task.start_time && (
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>
                    {format(new Date(task.start_time), 'HH:mm')}
                    {task.end_time && ` - ${format(new Date(task.end_time), 'HH:mm')}`}
                  </span>
                </div>
              )}
            </div>
            {task.content && (
              <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                {task.content}
              </p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="mr-2 h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onMarkDone}>
                <CheckCircle2 className="mr-2 h-3.5 w-3.5" />
                Mark as Done
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive">
                <Trash2 className="mr-2 h-3.5 w-3.5" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
