import { useAppStore } from '../store/useAppStore'
import { computeGoalProgress } from '../lib/calculations'
import { GoalProgress } from '../types'

export function useGoalProgress(): GoalProgress[] {
  const goals = useAppStore((s) => s.goals)
  const persons = useAppStore((s) => s.persons)
  const incomes = useAppStore((s) => s.incomes)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  return goals.map((goal) => computeGoalProgress(goal, persons, incomes, selectedMonth))
}
