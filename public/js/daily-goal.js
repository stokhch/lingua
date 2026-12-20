export const DEFAULT_DAILY_GOAL = 200;
export const MAX_DAILY_GOAL = 500;
export const DAILY_GOAL_PRESETS = [20, 50, 100, 150, DEFAULT_DAILY_GOAL, 250, MAX_DAILY_GOAL];

export function normalizeDailyGoal(value) {
  const goal = typeof value === 'string' || typeof value === 'number' ? Math.floor(Number(value)) : NaN;
  return Number.isFinite(goal) && goal > 0 ? Math.min(goal, MAX_DAILY_GOAL) : DEFAULT_DAILY_GOAL;
}
