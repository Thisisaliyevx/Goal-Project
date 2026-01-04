import { useState } from 'react';
import { format, addMonths, subMonths, addDays, subDays, startOfWeek, endOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAllTasks, useAllMilestones, useUpdateTask, useCreateTask, Task } from '@/hooks/useGoals';
import { TaskDialog } from '@/components/planner/TaskDialog';
import { MonthView } from '@/components/calendar/MonthView';
import { WeekView } from '@/components/calendar/WeekView';
import { DayView } from '@/components/calendar/DayView';
import { expandRecurringTask } from '@/lib/calendar-utils';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [selectedMilestones, setSelectedMilestones] = useState<string[]>([]);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { data: allTasks = [] } = useAllTasks();
  const { data: milestones = [] } = useAllMilestones();
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();

  const startDate = view === 'month'
    ? startOfWeek(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))
    : view === 'week'
    ? startOfWeek(currentDate)
    : currentDate;

  const endDate = view === 'month'
    ? endOfWeek(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0))
    : view === 'week'
    ? endOfWeek(currentDate)
    : currentDate;

  const expandedTasks = allTasks.flatMap((task) =>
    expandRecurringTask(task, startDate, endDate)
  );

  const filteredTasks = selectedMilestones.length > 0
    ? expandedTasks.filter((task) => selectedMilestones.includes(task.milestone_id))
    : expandedTasks;

  const calendarTasks = filteredTasks.filter((task) => task.start_time || task.due_date);

  const handlePrevious = () => {
    if (view === 'month') {
      setCurrentDate(subMonths(currentDate, 1));
    } else if (view === 'week') {
      setCurrentDate(subDays(currentDate, 7));
    } else {
      setCurrentDate(subDays(currentDate, 1));
    }
  };

  const handleNext = () => {
    if (view === 'month') {
      setCurrentDate(addMonths(currentDate, 1));
    } else if (view === 'week') {
      setCurrentDate(addDays(currentDate, 7));
    } else {
      setCurrentDate(addDays(currentDate, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleCreateTask = (data: any) => {
    const taskData = { ...data };

    if (selectedDate && !data.due_date) {
      taskData.due_date = format(selectedDate, 'yyyy-MM-dd');
    }

    createTask.mutate(taskData, {
      onSuccess: () => {
        setTaskDialogOpen(false);
        setSelectedDate(null);
      },
    });
  };

  const handleUpdateTask = (data: any) => {
    updateTask.mutate(data, {
      onSuccess: () => setEditingTask(null),
    });
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setTaskDialogOpen(true);
  };

  const handleToggleMilestone = (milestoneId: string) => {
    setSelectedMilestones((prev) =>
      prev.includes(milestoneId)
        ? prev.filter((id) => id !== milestoneId)
        : [...prev, milestoneId]
    );
  };

  const getDateTitle = () => {
    if (view === 'month') {
      return format(currentDate, 'MMMM yyyy');
    } else if (view === 'week') {
      const start = startOfWeek(currentDate);
      const end = endOfWeek(currentDate);
      return `${format(start, 'MMM d')} - ${format(end, 'MMM d, yyyy')}`;
    } else {
      return format(currentDate, 'EEEE, MMMM d, yyyy');
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendar</h1>
          <p className="text-muted-foreground">Schedule and manage your tasks</p>
        </div>
        <Button onClick={() => setTaskDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Event
        </Button>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePrevious}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={handleToday}>
            Today
          </Button>
          <Button variant="outline" size="icon" onClick={handleNext}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <div className="ml-4 flex items-center gap-2">
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{getDateTitle()}</span>
          </div>
        </div>

        <Tabs value={view} onValueChange={(v) => setView(v as any)}>
          <TabsList>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="day">Day</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="flex-1">
          {view === 'month' && (
            <MonthView
              currentDate={currentDate}
              tasks={calendarTasks}
              onTaskClick={handleTaskClick}
              onDateClick={handleDateClick}
            />
          )}
          {view === 'week' && (
            <WeekView
              currentDate={currentDate}
              tasks={calendarTasks}
              onTaskClick={handleTaskClick}
              onDateClick={handleDateClick}
              onTaskUpdate={handleUpdateTask}
            />
          )}
          {view === 'day' && (
            <DayView
              currentDate={currentDate}
              tasks={calendarTasks}
              onTaskClick={handleTaskClick}
              onDateClick={handleDateClick}
              onTaskUpdate={handleUpdateTask}
            />
          )}
        </div>

        <div className="w-full lg:w-64">
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="mb-3 font-medium">Filter by Milestone</h3>
            <div className="space-y-2">
              <Button
                variant={selectedMilestones.length === 0 ? 'default' : 'outline'}
                size="sm"
                className="w-full justify-start"
                onClick={() => setSelectedMilestones([])}
              >
                All Milestones
              </Button>
              {milestones.map((milestone) => (
                <Button
                  key={milestone.id}
                  variant={selectedMilestones.includes(milestone.id) ? 'default' : 'outline'}
                  size="sm"
                  className="w-full justify-start text-left"
                  onClick={() => handleToggleMilestone(milestone.id)}
                >
                  <span className="truncate">{milestone.title}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {taskDialogOpen && (
        <TaskDialog
          open={taskDialogOpen}
          onOpenChange={(open) => {
            setTaskDialogOpen(open);
            if (!open) setSelectedDate(null);
          }}
          milestoneId={milestones[0]?.id || ''}
          onSubmit={handleCreateTask}
          loading={createTask.isPending}
          prefilledDate={selectedDate}
        />
      )}

      {editingTask && (
        <TaskDialog
          open={!!editingTask}
          onOpenChange={(open) => !open && setEditingTask(null)}
          task={editingTask}
          milestoneId={editingTask.milestone_id}
          onSubmit={handleUpdateTask}
          loading={updateTask.isPending}
        />
      )}
    </div>
  );
}
