import { useMemo } from "react";
import { format, startOfWeek, addDays, subDays, isSameDay, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

interface CalendarHeatmapProps {
  completionDates: string[];
  weeks?: number;
}

export function CalendarHeatmap({ completionDates, weeks = 12 }: CalendarHeatmapProps) {
  const heatmapData = useMemo(() => {
    const today = new Date();
    const startDate = subDays(today, weeks * 7);
    const weekStart = startOfWeek(startDate, { weekStartsOn: 0 });

    const days = [];
    for (let i = 0; i < weeks * 7; i++) {
      const date = addDays(weekStart, i);
      const dateStr = format(date, "yyyy-MM-dd");
      const hasCompletion = completionDates.some(d => {
        const normalizedDate = d.includes("T") ? d : d + "T00:00:00";
        return isSameDay(parseISO(normalizedDate), date);
      });
      
      days.push({
        date,
        dateStr,
        hasCompletion,
        isFuture: date > today,
      });
    }

    const weekGroups = [];
    for (let i = 0; i < weeks; i++) {
      weekGroups.push(days.slice(i * 7, (i + 1) * 7));
    }

    return weekGroups;
  }, [completionDates, weeks]);

  const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        <div className="flex flex-col gap-1 w-4 justify-around text-xs text-muted-foreground pr-2">
          {weekdays.map((day, i) => (
            <div key={i} className="h-3 flex items-center justify-end">
              {day}
            </div>
          ))}
        </div>
        
        <div className="flex gap-1 flex-1">
          {heatmapData.map((week, weekIndex) => (
            <div key={weekIndex} className="flex flex-col gap-1 flex-1">
              {week.map((day, dayIndex) => (
                <div
                  key={dayIndex}
                  data-testid={`heatmap-day-${day.dateStr}`}
                  title={format(day.date, "MMM d, yyyy")}
                  className={cn(
                    "h-3 rounded-sm transition-colors",
                    day.isFuture
                      ? "bg-transparent"
                      : day.hasCompletion
                      ? "bg-primary"
                      : "bg-muted"
                  )}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>Less</span>
        <div className="flex gap-1">
          <div className="h-3 w-3 rounded-sm bg-muted" />
          <div className="h-3 w-3 rounded-sm bg-primary/40" />
          <div className="h-3 w-3 rounded-sm bg-primary/70" />
          <div className="h-3 w-3 rounded-sm bg-primary" />
        </div>
        <span>More</span>
      </div>
    </div>
  );
}
