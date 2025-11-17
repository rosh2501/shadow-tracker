import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const tabs = [
  { path: "/", label: "Today" },
  { path: "/progress", label: "Progress" },
];

export function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="border-b border-border bg-background">
      <div className="max-w-4xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">Habit Tracker</h1>
          
          <div className="flex gap-1 bg-muted p-1 rounded-md">
            {tabs.map((tab) => (
              <Link
                key={tab.path}
                href={tab.path}
                data-testid={`link-nav-${tab.label.toLowerCase()}`}
                className={cn(
                  "px-4 py-1.5 text-sm font-medium rounded transition-colors",
                  location === tab.path
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
