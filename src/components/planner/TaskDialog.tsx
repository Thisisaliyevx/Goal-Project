import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Task } from '@/hooks/useGoals';

interface TaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task?: Task | null;
  milestoneId: string;
  onSubmit: (data: any) => void;
  loading?: boolean;
  prefilledDate?: Date | null;
}

export function TaskDialog({ open, onOpenChange, task, milestoneId, onSubmit, loading, prefilledDate }: TaskDialogProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState('0');
  const [status, setStatus] = useState('TODO');
  const [dueDate, setDueDate] = useState<Date>();
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [allDay, setAllDay] = useState(false);
  const [recurrencePattern, setRecurrencePattern] = useState('NONE');
  const [recurrenceEndDate, setRecurrenceEndDate] = useState<Date>();

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setContent(task.content || '');
      setPriority(String(task.priority));
      setStatus(task.status);
      setDueDate(task.due_date ? new Date(task.due_date) : undefined);
      setStartTime(task.start_time ? format(new Date(task.start_time), "HH:mm") : '');
      setEndTime(task.end_time ? format(new Date(task.end_time), "HH:mm") : '');
      setAllDay(task.all_day || false);
      setRecurrencePattern(task.recurrence_pattern || 'NONE');
      setRecurrenceEndDate(task.recurrence_end_date ? new Date(task.recurrence_end_date) : undefined);
    } else {
      setTitle('');
      setContent('');
      setPriority('0');
      setStatus('TODO');
      setDueDate(prefilledDate || undefined);
      setStartTime('');
      setEndTime('');
      setAllDay(false);
      setRecurrencePattern('NONE');
      setRecurrenceEndDate(undefined);
    }
  }, [task, open, prefilledDate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const data: any = {
      milestone_id: milestoneId,
      title: title.trim(),
      content: content.trim() || undefined,
      priority: parseInt(priority),
      status,
      due_date: dueDate ? format(dueDate, 'yyyy-MM-dd') : undefined,
      all_day: allDay,
    };

    if (startTime && dueDate) {
      const [hours, minutes] = startTime.split(':');
      const startDateTime = new Date(dueDate);
      startDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      data.start_time = startDateTime.toISOString();
    }

    if (endTime && dueDate) {
      const [hours, minutes] = endTime.split(':');
      const endDateTime = new Date(dueDate);
      endDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      data.end_time = endDateTime.toISOString();

      if (data.start_time) {
        const duration = (new Date(data.end_time).getTime() - new Date(data.start_time).getTime()) / 60000;
        data.duration = duration;
      }
    }

    if (recurrencePattern !== 'NONE') {
      data.recurrence_pattern = recurrencePattern;
      data.recurrence_rule = `FREQ=${recurrencePattern}`;
      data.recurrence_end_date = recurrenceEndDate ? format(recurrenceEndDate, 'yyyy-MM-dd') : undefined;
    }

    onSubmit(task ? { id: task.id, ...data } : data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
            <DialogDescription>
              {task ? 'Update your daily action' : 'Add a new action item to this milestone'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Review design mockups"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Description</Label>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Add details..."
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Low</SelectItem>
                    <SelectItem value="1">Medium</SelectItem>
                    <SelectItem value="2">High</SelectItem>
                    <SelectItem value="3">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="TODO">To Do</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="DONE">Done</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !dueDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>All Day Event</Label>
                <Switch checked={allDay} onCheckedChange={setAllDay} />
              </div>
            </div>
            {!allDay && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start-time">Start Time</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="start-time"
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end-time">End Time</Label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="end-time"
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Recurrence</Label>
              <Select value={recurrencePattern} onValueChange={setRecurrencePattern}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">None</SelectItem>
                  <SelectItem value="DAILY">Daily</SelectItem>
                  <SelectItem value="WEEKLY">Weekly</SelectItem>
                  <SelectItem value="MONTHLY">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {recurrencePattern !== 'NONE' && (
              <div className="space-y-2">
                <Label>Recurrence End Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !recurrenceEndDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {recurrenceEndDate ? format(recurrenceEndDate, 'PPP') : 'Pick end date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={recurrenceEndDate}
                      onSelect={setRecurrenceEndDate}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading ? 'Saving...' : task ? 'Update' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
