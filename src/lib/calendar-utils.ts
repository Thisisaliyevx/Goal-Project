import { startOfMonth, endOfMonth, eachDayOfInterval, format, addMonths, subMonths, startOfWeek, endOfWeek, addDays, isSameDay, isSameMonth, startOfDay, addMinutes, differenceInMinutes } from 'date-fns';
import { Task } from '@/hooks/useGoals';

export function generateMonthDays(date: Date): Date[] {
  const start = startOfWeek(startOfMonth(date));
  const end = endOfWeek(endOfMonth(date));
  return eachDayOfInterval({ start, end });
}

export function generateWeekDays(date: Date): Date[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getTimeSlots(slotDuration: number = 60): string[] {
  const slots: string[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += slotDuration) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      slots.push(timeString);
    }
  }
  return slots;
}

export function calculateEventPosition(startTime: Date, duration: number, slotHeight: number = 60): { top: number; height: number } {
  const startOfDayTime = startOfDay(startTime);
  const minutesFromStart = differenceInMinutes(startTime, startOfDayTime);
  const top = (minutesFromStart / 60) * slotHeight;
  const height = (duration / 60) * slotHeight;

  return { top, height: Math.max(height, 30) };
}

export function expandRecurringTask(task: Task, startDate: Date, endDate: Date): Task[] {
  if (!task.recurrence_pattern || task.recurrence_pattern === 'NONE') {
    return [task];
  }

  const instances: Task[] = [];
  const recurrenceEnd = task.recurrence_end_date ? new Date(task.recurrence_end_date) : endDate;
  let currentDate = task.start_time ? new Date(task.start_time) : new Date(task.due_date || startDate);

  switch (task.recurrence_pattern) {
    case 'DAILY':
      while (currentDate <= recurrenceEnd && currentDate <= endDate) {
        if (currentDate >= startDate) {
          instances.push({
            ...task,
            id: `${task.id}-${format(currentDate, 'yyyy-MM-dd')}`,
            instance_date: format(currentDate, 'yyyy-MM-dd'),
            start_time: currentDate.toISOString(),
            end_time: task.end_time ? addMinutes(currentDate, task.duration || 60).toISOString() : null,
          });
        }
        currentDate = addDays(currentDate, 1);
      }
      break;

    case 'WEEKLY':
      while (currentDate <= recurrenceEnd && currentDate <= endDate) {
        if (currentDate >= startDate) {
          instances.push({
            ...task,
            id: `${task.id}-${format(currentDate, 'yyyy-MM-dd')}`,
            instance_date: format(currentDate, 'yyyy-MM-dd'),
            start_time: currentDate.toISOString(),
            end_time: task.end_time ? addMinutes(currentDate, task.duration || 60).toISOString() : null,
          });
        }
        currentDate = addDays(currentDate, 7);
      }
      break;

    case 'MONTHLY':
      while (currentDate <= recurrenceEnd && currentDate <= endDate) {
        if (currentDate >= startDate) {
          instances.push({
            ...task,
            id: `${task.id}-${format(currentDate, 'yyyy-MM-dd')}`,
            instance_date: format(currentDate, 'yyyy-MM-dd'),
            start_time: currentDate.toISOString(),
            end_time: task.end_time ? addMinutes(currentDate, task.duration || 60).toISOString() : null,
          });
        }
        currentDate = addMonths(currentDate, 1);
      }
      break;
  }

  return instances;
}

export function groupEventsByDay(tasks: Task[]): Map<string, Task[]> {
  const grouped = new Map<string, Task[]>();

  tasks.forEach((task) => {
    const dateKey = task.start_time
      ? format(new Date(task.start_time), 'yyyy-MM-dd')
      : task.due_date
      ? format(new Date(task.due_date), 'yyyy-MM-dd')
      : format(new Date(), 'yyyy-MM-dd');

    if (!grouped.has(dateKey)) {
      grouped.set(dateKey, []);
    }
    grouped.get(dateKey)!.push(task);
  });

  return grouped;
}
