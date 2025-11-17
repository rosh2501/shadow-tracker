import { useQuery } from "@tanstack/react-query";
import { StatsCards } from "@/components/stats-cards";
import { CalendarHeatmap } from "@/components/calendar-heatmap";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { AlertCircle, TrendingUp } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ProgressStats, HabitWithStats, Completion } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

export default function Progress() {
  const { data: stats, isLoading: statsLoading } = useQuery<ProgressStats>({
    queryKey: ["/api/stats"],
  });

  const { data: habits, isLoading: habitsLoading } = useQuery<HabitWithStats[]>({
    queryKey: ["/api/habits"],
  });

  const { data: completions, isLoading: completionsLoading } = useQuery<Completion[]>({
    queryKey: ["/api/completions"],
  });

  const isLoading = statsLoading || habitsLoading || completionsLoading;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!stats || !habits || !completions) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load progress data. Please try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const completionDates = completions.map(c => c.date);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Progress</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Track your consistency and streaks
          </p>
        </div>

        <StatsCards stats={stats} />

        <Card className="p-6">
          <h3 className="text-lg font-medium text-foreground mb-4">Activity Overview</h3>
          <CalendarHeatmap completionDates={completionDates} />
        </Card>

        {habits.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-foreground">Habit Breakdown</h3>
            <div className="space-y-3">
              {habits.map((habit) => (
                <Card
                  key={habit.id}
                  data-testid={`habit-detail-${habit.id}`}
                  className="p-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-foreground">
                          {habit.name}
                        </h4>
                        {habit.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {habit.description}
                          </p>
                        )}
                      </div>
                      {habit.currentStreak > 0 && (
                        <Badge variant="secondary" className="tabular-nums">
                          {habit.currentStreak} day streak
                        </Badge>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-4 pt-2">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Total Completions
                        </p>
                        <p className="text-lg font-semibold text-foreground tabular-nums">
                          {habit.totalCompletions}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Longest Streak
                        </p>
                        <p className="text-lg font-semibold text-foreground tabular-nums">
                          {habit.longestStreak}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">
                          Completion Rate
                        </p>
                        <p className="text-lg font-semibold text-foreground tabular-nums">
                          {Math.round(habit.completionRate)}%
                        </p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${habit.completionRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {habits.length === 0 && (
          <div className="text-center py-12">
            <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              Start adding habits to track your progress
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
