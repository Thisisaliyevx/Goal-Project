import { useNavigate } from 'react-router-dom';
import { Target, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useProfile } from '@/hooks/useProfile';
import { useGoals, useAllMilestones, useAllTasks } from '@/hooks/useGoals';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data: profile, isLoading: profileLoading } = useProfile();
  const { data: goals = [], isLoading: goalsLoading } = useGoals();
  const { data: allMilestones = [] } = useAllMilestones();
  const { data: allTasks = [] } = useAllTasks();

  const today = new Date().toISOString().split('T')[0];
  const activeTasks = allTasks.filter((t) => t.status === 'IN_PROGRESS').length;
  const completedToday = allTasks.filter(
    (t) => t.status === 'DONE' && t.updated_at.split('T')[0] === today
  ).length;
  const pendingMilestones = allMilestones.filter((m) => m.status !== 'DONE').length;

  const isLoading = profileLoading || goalsLoading;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Section */}
      <div className="space-y-1">
        {isLoading ? (
          <Skeleton className="h-9 w-64" />
        ) : (
          <h1 className="text-3xl font-bold">
            Welcome back, {profile?.name || 'there'}!
          </h1>
        )}
        <p className="text-muted-foreground">
          Here's an overview of your productivity journey
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card
          className="cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg"
          onClick={() => navigate('/planner')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Tasks
            </CardTitle>
            <Clock className="h-5 w-5 text-status-in-progress" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{activeTasks}</div>
            <p className="text-xs text-muted-foreground">Tasks in progress</p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg"
          onClick={() => navigate('/planner')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed Today
            </CardTitle>
            <CheckCircle2 className="h-5 w-5 text-status-done" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{completedToday}</div>
            <p className="text-xs text-muted-foreground">Tasks finished today</p>
          </CardContent>
        </Card>

        <Card
          className="cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg"
          onClick={() => navigate('/planner')}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Milestones
            </CardTitle>
            <Target className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingMilestones}</div>
            <p className="text-xs text-muted-foreground">Awaiting completion</p>
          </CardContent>
        </Card>
      </div>

      {/* Goals Progress */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Goals Progress</h2>
        </div>

        {goalsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : goals.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-10">
              <Target className="h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-medium">No goals yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Head to the Planner to create your first goal
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {goals.map((goal) => {
              const goalMilestones = allMilestones.filter((m) => m.goal_id === goal.id);
              const completed = goalMilestones.filter((m) => m.status === 'DONE').length;
              const progress = goalMilestones.length > 0 
                ? (completed / goalMilestones.length) * 100 
                : 0;

              return (
                <Card
                  key={goal.id}
                  className="cursor-pointer transition-all hover:shadow-lg"
                  onClick={() => navigate('/planner')}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{goal.title}</CardTitle>
                      <span className="text-sm font-medium text-primary">
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">Year {goal.year}</p>
                  </CardHeader>
                  <CardContent>
                    <Progress value={progress} className="h-2" />
                    <p className="mt-2 text-xs text-muted-foreground">
                      {completed} of {goalMilestones.length} milestones completed
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
