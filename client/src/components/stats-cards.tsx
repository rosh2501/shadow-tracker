import { Card } from "@/components/ui/card";
import type { ProgressStats } from "@shared/schema";

interface StatsCardsProps {
  stats: ProgressStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: "Current Streak",
      value: stats.currentStreak,
      suffix: stats.currentStreak === 1 ? "day" : "days",
      testId: "stat-current-streak",
    },
    {
      label: "Longest Streak",
      value: stats.longestStreak,
      suffix: stats.longestStreak === 1 ? "day" : "days",
      testId: "stat-longest-streak",
    },
    {
      label: "Completion Rate",
      value: Math.round(stats.completionRate),
      suffix: "%",
      testId: "stat-completion-rate",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      {cards.map((card) => (
        <Card key={card.label} className="p-4">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {card.label}
            </p>
            <div className="flex items-baseline gap-1">
              <span
                data-testid={card.testId}
                className="text-3xl font-bold text-foreground tabular-nums"
              >
                {card.value}
              </span>
              <span className="text-sm text-muted-foreground">
                {card.suffix}
              </span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
