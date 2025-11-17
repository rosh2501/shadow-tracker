import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, Flame } from "lucide-react";
import type { HabitWithStats } from "@shared/schema";
import { cn } from "@/lib/utils";

interface HabitItemProps {
  habit: HabitWithStats;
  onToggle: (habitId: string) => void;
  onDelete: (habitId: string) => void;
  isPending?: boolean;
}

export function HabitItem({ habit, onToggle, onDelete, isPending }: HabitItemProps) {
  return (
    <div
      data-testid={`habit-item-${habit.id}`}
      className={cn(
        "group flex items-center gap-4 p-4 rounded-md border border-border bg-card transition-all",
        "hover-elevate"
      )}
    >
      <Checkbox
        data-testid={`checkbox-habit-${habit.id}`}
        checked={habit.completedToday}
        onCheckedChange={() => onToggle(habit.id)}
        disabled={isPending}
        className="h-6 w-6"
      />
      
      <div className="flex-1 min-w-0">
        <h3 className={cn(
          "text-base font-medium text-foreground",
          habit.completedToday && "opacity-70"
        )}>
          {habit.name}
        </h3>
        {habit.description && (
          <p className="text-sm text-muted-foreground mt-0.5 truncate">
            {habit.description}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {habit.currentStreak > 0 && (
          <Badge
            data-testid={`badge-streak-${habit.id}`}
            variant="secondary"
            className="gap-1 font-medium tabular-nums"
          >
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            {habit.currentStreak}
          </Badge>
        )}
        
        <Button
          data-testid={`button-delete-${habit.id}`}
          size="icon"
          variant="ghost"
          onClick={() => onDelete(habit.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
