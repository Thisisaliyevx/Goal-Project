import { format, isSameMonth, isSameDay, isToday } from 'date-fns';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Task } from '@/hooks/useGoals';
import { generateMonthDays, groupEventsByDay } from '@/lib/calendar-utils';

interface MonthViewProps {
  currentDate: Date;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onDateClick: (date: Date) => void;
}

const priorityColors = {
  0: 'bg-blue-500',
  1: 'bg-yellow-500',
  2: 'bg-orange-500',
  3: 'bg-red-500',
};

export function MonthView({ currentDate, tasks, onTaskClick, onDateClick }: MonthViewProps) {
  const days = generateMonthDays(currentDate);
  const groupedTasks = groupEventsByDay(tasks);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Card className="overflow-hidden">
      <div className="grid grid-cols-7 border-b border-border">
        {weekDays.map((day) => (
          <div key={day} className="border-r border-border p-2 text-center text-sm font-medium text-muted-foreground last:border-r-0">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const dateKey = format(day, 'yyyy-MM-dd');
          const dayTasks = groupedTasks.get(dateKey) || [];
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isCurrentDay = isToday(day);

          return (
            <div
              key={index}
              className={cn(
                'min-h-[100px] border-b border-r border-border p-2 last:border-r-0 cursor-pointer hover:bg-accent/50 transition-colors',
                !isCurrentMonth && 'bg-muted/30 text-muted-foreground'
              )}
              onClick={() => onDateClick(day)}
            >
              <div className={cn(
                'mb-1 flex h-6 w-6 items-center justify-center text-sm',
                isCurrentDay && 'rounded-full bg-primary text-primary-foreground'
              )}>
                {format(day, 'd')}
              </div>
              <div className="space-y-1">
                {dayTasks.slice(0, 3).map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      'cursor-pointer rounded px-1 py-0.5 text-xs text-white truncate',
                      priorityColors[task.priority as keyof typeof priorityColors]
                    )}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskClick(task);
                    }}
                  >
                    {task.title}
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    +{dayTasks.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
