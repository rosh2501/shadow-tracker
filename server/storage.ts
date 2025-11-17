import {
  type Habit,
  type InsertHabit,
  type Completion,
  type InsertCompletion,
  type HabitWithStats,
  type ProgressStats,
} from "@shared/schema";
import { randomUUID } from "crypto";
import {
  format,
  parseISO,
  differenceInDays,
  differenceInCalendarWeeks,
  differenceInCalendarMonths,
  subDays,
} from "date-fns";

export interface IStorage {
  // Habits
  getHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  deleteHabit(id: string): Promise<void>;

  // Completions
  getCompletions(): Promise<Completion[]>;
  getCompletionsByHabit(habitId: string): Promise<Completion[]>;
  getCompletion(habitId: string, date: string): Promise<Completion | undefined>;
  createCompletion(completion: InsertCompletion): Promise<Completion>;
  deleteCompletion(habitId: string, date: string): Promise<void>;

  // Stats
  getHabitsWithStats(): Promise<HabitWithStats[]>;
  getProgressStats(): Promise<ProgressStats>;
}

export class MemStorage implements IStorage {
  private habits: Map<string, Habit>;
  private completions: Map<string, Completion>;

  constructor() {
    this.habits = new Map();
    this.completions = new Map();
  }

  // Habits
  async getHabits(): Promise<Habit[]> {
    return Array.from(this.habits.values());
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    return this.habits.get(id);
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = {
      ...insertHabit,
      id,
      createdAt: new Date(),
    };
    this.habits.set(id, habit);
    return habit;
  }

  async deleteHabit(id: string): Promise<void> {
    this.habits.delete(id);
    // Delete associated completions
    const completionsToDelete = Array.from(this.completions.values())
      .filter((c) => c.habitId === id);
    completionsToDelete.forEach((c) => this.completions.delete(c.id));
  }

  // Completions
  async getCompletions(): Promise<Completion[]> {
    return Array.from(this.completions.values());
  }

  async getCompletionsByHabit(habitId: string): Promise<Completion[]> {
    return Array.from(this.completions.values()).filter(
      (c) => c.habitId === habitId
    );
  }

  async getCompletion(habitId: string, date: string): Promise<Completion | undefined> {
    return Array.from(this.completions.values()).find(
      (c) => c.habitId === habitId && c.date === date
    );
  }

  async createCompletion(insertCompletion: InsertCompletion): Promise<Completion> {
    const id = randomUUID();
    const completion: Completion = {
      ...insertCompletion,
      id,
      completedAt: new Date(),
    };
    this.completions.set(id, completion);
    return completion;
  }

  async deleteCompletion(habitId: string, date: string): Promise<void> {
    const completion = await this.getCompletion(habitId, date);
    if (completion) {
      this.completions.delete(completion.id);
    }
  }

  // Stats
  private calculateExpectedCompletions(
    habit: Habit,
    currentDate: Date
  ): number {
    const habitStart = parseISO(format(habit.createdAt, "yyyy-MM-dd") + "T00:00:00");
    const today = parseISO(format(currentDate, "yyyy-MM-dd") + "T00:00:00");

    switch (habit.frequency) {
      case "weekly":
        return Math.max(1, differenceInCalendarWeeks(today, habitStart) + 1);
      case "monthly":
        return Math.max(1, differenceInCalendarMonths(today, habitStart) + 1);
      case "daily":
      default:
        return Math.max(1, differenceInDays(today, habitStart) + 1);
    }
  }

  private calculateStreaks(completions: Completion[]): {
    currentStreak: number;
    longestStreak: number;
  } {
    if (completions.length === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    const sortedDates = completions
      .map((c) => c.date)
      .sort((a, b) => b.localeCompare(a));

    const today = format(new Date(), "yyyy-MM-dd");
    const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    // Calculate current streak
    if (sortedDates[0] === today || sortedDates[0] === yesterday) {
      currentStreak = 1;
      let expectedDate = sortedDates[0];

      for (let i = 1; i < sortedDates.length; i++) {
        const currentDate = sortedDates[i];
        const expectedPrevDay = format(subDays(parseISO(expectedDate + "T00:00:00"), 1), "yyyy-MM-dd");

        if (currentDate === expectedPrevDay) {
          currentStreak++;
          expectedDate = currentDate;
        } else {
          break;
        }
      }
    }

    // Calculate longest streak
    tempStreak = 1;
    longestStreak = 1;

    for (let i = 1; i < sortedDates.length; i++) {
      const currentDate = sortedDates[i];
      const prevDate = sortedDates[i - 1];
      const expectedPrevDay = format(subDays(parseISO(prevDate + "T00:00:00"), 1), "yyyy-MM-dd");

      if (currentDate === expectedPrevDay) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else {
        tempStreak = 1;
      }
    }

    return { currentStreak, longestStreak };
  }

  async getHabitsWithStats(): Promise<HabitWithStats[]> {
    const habits = await this.getHabits();
    const today = format(new Date(), "yyyy-MM-dd");
    const currentDate = new Date();

    return Promise.all(
      habits.map(async (habit) => {
        const completions = await this.getCompletionsByHabit(habit.id);
        const { currentStreak, longestStreak } = this.calculateStreaks(completions);
        const completedToday = completions.some((c) => c.date === today);

        const expectedCompletions = this.calculateExpectedCompletions(habit, currentDate);
        const completionRate = Math.min(100, (completions.length / expectedCompletions) * 100);

        return {
          ...habit,
          completedToday,
          currentStreak,
          longestStreak,
          totalCompletions: completions.length,
          completionRate,
        };
      })
    );
  }

  async getProgressStats(): Promise<ProgressStats> {
    const habitsWithStats = await this.getHabitsWithStats();
    const allCompletions = await this.getCompletions();

    if (habitsWithStats.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        completionRate: 0,
        totalHabits: 0,
        completedToday: 0,
      };
    }

    const completedToday = habitsWithStats.filter((h) => h.completedToday).length;

    const uniqueDates = Array.from(new Set(allCompletions.map((c) => c.date))).sort(
      (a, b) => b.localeCompare(a)
    );
    const { currentStreak, longestStreak } = this.calculateStreaks(
      uniqueDates.map((date) => ({ date } as Completion))
    );

    const currentDate = new Date();
    const totalExpected = habitsWithStats.reduce(
      (sum, habit) => sum + this.calculateExpectedCompletions(habit, currentDate),
      0
    );
    const totalCompletions = habitsWithStats.reduce((sum, h) => sum + h.totalCompletions, 0);
    const completionRate = totalExpected > 0
      ? Math.min(100, (totalCompletions / totalExpected) * 100)
      : 0;

    return {
      currentStreak,
      longestStreak,
      completionRate,
      totalHabits: habitsWithStats.length,
      completedToday,
    };
  }
}

export const storage = new MemStorage();
