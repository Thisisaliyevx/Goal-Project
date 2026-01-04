import { useState } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Task, useAllTasks, useAllMilestones, useUpdateTask } from '@/hooks/useGoals';
import { TaskCard } from './TaskCard';
import { TaskDialog } from './TaskDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

type Status = 'TODO' | 'IN_PROGRESS' | 'DONE';

const columns: { id: Status; title: string; color: string }[] = [
  { id: 'TODO', title: 'To Do', color: 'bg-status-todo' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-status-in-progress' },
  { id: 'DONE', title: 'Done', color: 'bg-status-done' },
];

function SortableTask({ task, onEdit, onDelete, onMarkDone }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} onEdit={onEdit} onDelete={onDelete} onMarkDone={onMarkDone} />
    </div>
  );
}

function DroppableColumn({ id, children }: { id: Status; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <div ref={setNodeRef} className={cn('h-full', isOver && 'ring-2 ring-primary ring-offset-2')}>
      {children}
    </div>
  );
}

export function KanbanBoard() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedMilestone, setSelectedMilestone] = useState<string>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const { data: allTasks = [], isLoading } = useAllTasks();
  const { data: milestones = [] } = useAllMilestones();
  const updateTask = useUpdateTask();

  const filteredTasks = selectedMilestone === 'all'
    ? allTasks
    : allTasks.filter((t) => t.milestone_id === selectedMilestone);

  const activeTask = allTasks.find((t) => t.id === activeId);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setActiveId(null);
      return;
    }

    const taskId = active.id as string;
    const targetStatus = over.id as Status;

    const task = allTasks.find((t) => t.id === taskId);
    if (task && task.status !== targetStatus) {
      updateTask.mutate({
        id: taskId,
        status: targetStatus,
      });
    }

    setActiveId(null);
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  const handleUpdateTask = (data: any) => {
    updateTask.mutate(data, {
      onSuccess: () => setEditingTask(null),
    });
  };

  const handleDeleteTask = () => {
    if (deletingTask) {
      updateTask.mutate(
        { id: deletingTask.id, status: 'DONE' },
        {
          onSuccess: () => setDeletingTask(null),
        }
      );
    }
  };

  const handleMarkTaskDone = (task: Task) => {
    updateTask.mutate({
      id: task.id,
      status: 'DONE',
    });
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((col) => (
          <Skeleton key={col.id} className="h-[400px]" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="mb-4">
        <Select value={selectedMilestone} onValueChange={setSelectedMilestone}>
          <SelectTrigger className="w-full md:w-64">
            <SelectValue placeholder="Filter by milestone" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Milestones</SelectItem>
            {milestones.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DndContext
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="grid gap-4 md:grid-cols-3">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter((t) => t.status === column.id);

            return (
              <DroppableColumn key={column.id} id={column.id}>
                <SortableContext
                  id={column.id}
                  items={columnTasks.map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <Card className="h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base font-medium">{column.title}</CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{columnTasks.length}</span>
                          <div className={`h-2 w-2 rounded-full ${column.color}`} />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2 min-h-[200px]">
                      {columnTasks.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                          No tasks
                        </p>
                      ) : (
                        columnTasks.map((task) => (
                          <SortableTask
                            key={task.id}
                            task={task}
                            onEdit={() => setEditingTask(task)}
                            onDelete={() => setDeletingTask(task)}
                            onMarkDone={() => handleMarkTaskDone(task)}
                          />
                        ))
                      )}
                    </CardContent>
                  </Card>
                </SortableContext>
              </DroppableColumn>
            );
          })}
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="opacity-80">
              <TaskCard
                task={activeTask}
                onEdit={() => {}}
                onDelete={() => {}}
                onMarkDone={() => {}}
              />
            </div>
          )}
        </DragOverlay>
      </DndContext>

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

      <DeleteConfirmDialog
        open={!!deletingTask}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title="Delete Task"
        description="Are you sure you want to delete this task? This action cannot be undone."
        onConfirm={handleDeleteTask}
        loading={updateTask.isPending}
      />
    </>
  );
}
