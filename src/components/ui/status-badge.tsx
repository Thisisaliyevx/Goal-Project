import { cn } from '@/lib/utils';

type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  TODO: {
    label: 'To Do',
    className: 'bg-status-todo/20 text-muted-foreground border-status-todo/30',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className: 'bg-status-in-progress/20 text-primary border-status-in-progress/30',
  },
  DONE: {
    label: 'Done',
    className: 'bg-status-done/20 text-status-done border-status-done/30',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
