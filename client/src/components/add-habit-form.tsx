import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddHabitFormProps {
  onAdd: (habit: { name: string; description?: string; category?: string; frequency?: string }) => void;
  isPending?: boolean;
}

export function AddHabitForm({ onAdd, isPending }: AddHabitFormProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [frequency, setFrequency] = useState("daily");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAdd({
      name: name.trim(),
      description: description.trim() || undefined,
      category: category.trim() || undefined,
      frequency: frequency || "daily",
    });

    setName("");
    setDescription("");
    setCategory("");
    setFrequency("daily");
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <Button
        data-testid="button-add-habit"
        onClick={() => setIsExpanded(true)}
        variant="outline"
        className="w-full gap-2"
      >
        <Plus className="h-4 w-4" />
        Add Habit
      </Button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 rounded-md border border-border bg-card space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">New Habit</h3>
        <Button
          data-testid="button-cancel-add"
          type="button"
          size="icon"
          variant="ghost"
          onClick={() => {
            setIsExpanded(false);
            setName("");
            setDescription("");
            setCategory("");
            setFrequency("daily");
          }}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3">
        <div>
          <Label htmlFor="habit-name" className="text-sm font-medium mb-2">
            Habit Name
          </Label>
          <Input
            id="habit-name"
            data-testid="input-habit-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Morning meditation"
            autoFocus
            required
          />
        </div>

        <div>
          <Label htmlFor="habit-description" className="text-sm font-medium mb-2">
            Description (optional)
          </Label>
          <Textarea
            id="habit-description"
            data-testid="input-habit-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add details about this habit..."
            rows={2}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="habit-category" className="text-sm font-medium mb-2">
              Category (optional)
            </Label>
            <Input
              id="habit-category"
              data-testid="input-habit-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Health"
            />
          </div>

          <div>
            <Label htmlFor="habit-frequency" className="text-sm font-medium mb-2">
              Frequency
            </Label>
            <Select value={frequency} onValueChange={setFrequency}>
              <SelectTrigger id="habit-frequency" data-testid="select-habit-frequency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          data-testid="button-save-habit"
          type="submit"
          disabled={!name.trim() || isPending}
          className="flex-1"
        >
          Save Habit
        </Button>
      </div>
    </form>
  );
}
