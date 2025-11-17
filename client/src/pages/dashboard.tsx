import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { HabitItem } from "@/components/habit-item";
import { AddHabitForm } from "@/components/add-habit-form";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";
import type { HabitWithStats } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { toast } = useToast();
  const today = format(new Date(), "yyyy-MM-dd");

  const { data: habits, isLoading, error } = useQuery<HabitWithStats[]>({
    queryKey: ["/api/habits"],
  });

  const toggleMutation = useMutation({
    mutationFn: async ({ habitId, completedToday }: { habitId: string; completedToday: boolean }) => {
      if (completedToday) {
        await apiRequest("DELETE", `/api/habits/${habitId}/completions/${today}`);
      } else {
        await apiRequest("POST", `/api/habits/${habitId}/completions`, { date: today });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
    },
  });

  const addMutation = useMutation({
    mutationFn: async (habit: { name: string; description?: string; category?: string; frequency?: string }) => {
      return apiRequest("POST", "/api/habits", habit);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Habit added",
        description: "Your new habit has been created successfully.",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return apiRequest("DELETE", `/api/habits/${habitId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Habit deleted",
        description: "The habit has been removed.",
      });
    },
  });

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load habits. Please try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Today</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {format(new Date(), "EEEE, MMMM d, yyyy")}
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : habits && habits.length > 0 ? (
          <div className="space-y-3">
            {habits.map((habit) => (
              <HabitItem
                key={habit.id}
                habit={habit}
                onToggle={(habitId) => {
                  const habit = habits.find(h => h.id === habitId);
                  if (habit) {
                    toggleMutation.mutate({
                      habitId,
                      completedToday: habit.completedToday,
                    });
                  }
                }}
                onDelete={deleteMutation.mutate}
                isPending={toggleMutation.isPending}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No habits yet. Add your first one to get started!
            </p>
          </div>
        )}

        <AddHabitForm
          onAdd={addMutation.mutate}
          isPending={addMutation.isPending}
        />
      </div>
    </div>
  );
}
