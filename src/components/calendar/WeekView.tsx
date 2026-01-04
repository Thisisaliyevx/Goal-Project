import { format, isSameDay, addMinutes } from 'date-fns';
import { DndContext, DragEndEvent, useDraggable, useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Task } from '@/hooks/useGoals';
import { generateWeekDays, getTimeSlots, calculateEventPosition } from '@/lib/calendar-utils';

interface WeekViewProps {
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
        'absolute cursor-move rounded p-2 text-xs text-white shadow-sm hover:shadow-md transition-shadow mx-0.5',
        priorityColors[task.priority as keyof typeof priorityColors]
      )}
      onClick={onClick}
    >
      <div className="font-medium truncate">{task.title}</div>
      {task.end_time && (
        <div className="text-[10px] opacity-90">
          {format(new Date(task.start_time), 'HH:mm')} - {format(new Date(task.end_time), 'HH:mm')}
        </div>
      )}
    </div>
  );
}

function DroppableTimeSlot({ id, day, time, children, onClick }: any) {
  const { setNodeRef, isOver } = useDroppable({
    id,
    data: { day, time },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'border-r border-border last:border-r-0 hover:bg-accent/20 cursor-pointer',
        isOver && 'bg-primary/20'
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function WeekView({ currentDate, tasks, onTaskClick, onDateClick, onTaskUpdate }: WeekViewProps) {
  const weekDays = generateWeekDays(currentDate);
  const timeSlots = getTimeSlots(60);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const task = active.data.current?.task as Task;
    const dropData = over.data.current;

    if (!task || !dropData) return;

    const [hours, minutes] = dropData.time.split(':').map(Number);
    const newStartTime = new Date(dropData.day);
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
        <div className="min-w-[800px]">
          <div className="grid grid-cols-8 border-b border-border sticky top-0 bg-card z-10">
            <div className="border-r border-border p-2" />
            {weekDays.map((day) => {
              const isToday = isSameDay(day, new Date());
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    'border-r border-border p-2 text-center last:border-r-0',
                    isToday && 'bg-primary/10'
                  )}
                >
                  <div className={cn(
                    'text-sm font-medium',
                    isToday && 'text-primary'
                  )}>
                    {format(day, 'EEE')}
                  </div>
                  <div className={cn(
                    'text-lg',
                    isToday && 'font-bold text-primary'
                  )}>
                    {format(day, 'd')}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="relative">
            {timeSlots.map((time) => (
              <div key={time} className="grid grid-cols-8 border-b border-border h-16">
                <div className="border-r border-border px-2 py-1 text-xs text-muted-foreground">
                  {time}
                </div>
                {weekDays.map((day) => (
                  <DroppableTimeSlot
                    key={`${day.toISOString()}-${time}`}
                    id={`${day.toISOString()}-${time}`}
                    day={day}
                    time={time}
                    onClick={() => onDateClick(day)}
                  />
                ))}
              </div>
            ))}
            {weekDays.map((day, dayIndex) => {
              const dayTasks = tasks.filter((task) => {
                if (task.start_time) {
                  return isSameDay(new Date(task.start_time), day);
                }
                return false;
              });

              return (
                <div
                  key={day.toISOString()}
                  className="absolute top-0"
                  style={{
                    left: `${((dayIndex + 1) / 8) * 100}%`,
                    width: `${(1 / 8) * 100}%`,
                  }}
                >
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
                          left: '4px',
                          right: '4px',
                        }}
                        onClick={(e: any) => {
                          e.stopPropagation();
                          onTaskClick(task);
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>
    </DndContext>
  );
}
