export const MIN_DAILY_GOAL = 100;
export const DEFAULT_DAILY_GOAL = 200;
export const MAX_DAILY_GOAL = 500;
export const DAILY_GOAL_PRESETS = [MIN_DAILY_GOAL, 150, DEFAULT_DAILY_GOAL, 250, MAX_DAILY_GOAL];

export function normalizeDailyGoal(value) {
  const numeric = typeof value === 'number' || (typeof value === 'string' && value.trim() !== '');
  const goal = numeric ? Math.floor(Number(value)) : NaN;
  return Number.isFinite(goal) ? Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, goal)) : DEFAULT_DAILY_GOAL;
}
