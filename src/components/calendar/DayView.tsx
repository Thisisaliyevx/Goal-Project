import { format, isSameDay, addMinutes } from 'date-fns';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Task } from '@/hooks/useGoals';
import { getTimeSlots, calculateEventPosition } from '@/lib/calendar-utils';

interface DayViewProps {
  currentDate: Date;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onDateClick: (date: Date) => void;
  onTaskUpdate: (data: any) => void;
}

const priorityColors = {
  0: 'bg-blue-500',
  1: 'bg-yellow-500',
  2: 'bg-orange-500',
  3: 'bg-red-500',
};

function DraggableEvent({ task, style, onClick }: any) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const draggableStyle = {
    ...style,
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 999 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={draggableStyle}
      {...listeners}
      {...attributes}
      className={cn(
        'absolute cursor-move rounded p-3 text-sm text-white shadow-sm hover:shadow-md transition-shadow mx-2',
        priorityColors[task.priority as keyof typeof priorityColors]
      )}
      onClick={onClick}
    >
      <div className="font-medium">{task.title}</div>
      {task.end_time && (
        <div className="text-xs opacity-90 mt-1">
          {format(new Date(task.start_time), 'HH:mm')} - {format(new Date(task.end_time), 'HH:mm')}
        </div>
      )}
      {task.content && (
        <div className="text-xs opacity-80 mt-1 line-clamp-2">{task.content}</div>
      )}
    </div>
  );
}

function DroppableTimeSlot({ id, time, children, onClick }: any) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { time },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'hover:bg-accent/20 cursor-pointer',
        isOver && 'bg-primary/20'
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function DayView({ currentDate, tasks, onTaskClick, onDateClick, onTaskUpdate }: DayViewProps) {
  const timeSlots = getTimeSlots(60);

  const dayTasks = tasks.filter((task) => {
    if (task.start_time) {
      return isSameDay(new Date(task.start_time), currentDate);
    }
    if (task.due_date) {
      return isSameDay(new Date(task.due_date), currentDate);
    }
    return false;
  });

  const currentHour = new Date().getHours();
  const currentMinute = new Date().getMinutes();
  const currentTimeTop = ((currentHour * 60 + currentMinute) / 60) * 64;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const task = active.data.current?.task as Task;
    const dropData = over.data.current;

    if (!task || !dropData) return;

    const [hours, minutes] = dropData.time.split(':').map(Number);
    const newStartTime = new Date(currentDate);
    newStartTime.setHours(hours, minutes, 0, 0);

    const duration = task.duration || 60;
    const newEndTime = addMinutes(newStartTime, duration);

    onTaskUpdate({
      id: task.id,
      start_time: newStartTime.toISOString(),
      end_time: newEndTime.toISOString(),
      due_date: format(newStartTime, 'yyyy-MM-dd'),
    });
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <Card className="overflow-auto">
        <div className="relative">
          {timeSlots.map((time) => (
            <div key={time} className="grid grid-cols-[80px_1fr] border-b border-border h-16">
              <div className="border-r border-border px-2 py-1 text-sm text-muted-foreground">
                {time}
              </div>
              <DroppableTimeSlot
                id={`${time}`}
                time={time}
                onClick={() => onDateClick(currentDate)}
              />
            </div>
          ))}
          <div className="absolute top-0 left-20 right-0">
            {dayTasks.map((task) => {
              if (!task.start_time) return null;
              const { top, height } = calculateEventPosition(
                new Date(task.start_time),
                task.duration || 60,
                64
              );

              return (
                <DraggableEvent
                  key={task.id}
                  task={task}
                  style={{
                    top: `${top}px`,
                    height: `${height}px`,
                    left: '0',
                    right: '0',
                  }}
                  onClick={(e: any) => {
                    e.stopPropagation();
                    onTaskClick(task);
                  }}
                />
              );
            })}
            {isSameDay(currentDate, new Date()) && (
              <div
                className="absolute left-0 right-0 border-t-2 border-red-500"
                style={{ top: `${currentTimeTop}px` }}
              >
                <div className="absolute -left-1 -top-1 h-2 w-2 rounded-full bg-red-500" />
              </div>
            )}
          </div>
        </div>
      </Card>
    </DndContext>
  );
}
