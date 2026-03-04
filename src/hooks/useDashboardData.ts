import { useAppStore } from '../store/useAppStore'
import {
  getTotalIncome,
  getTotalExpenses,
  getBalance,
  getExpensesByCategory,
  getMonthSummaries,
} from '../lib/calculations'

export function useDashboardData() {
  const persons = useAppStore((s) => s.persons)
  const expenses = useAppStore((s) => s.expenses)
  const incomes = useAppStore((s) => s.incomes)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  const totalIncome = getTotalIncome(persons, incomes, selectedMonth)
  const totalExpenses = getTotalExpenses(expenses, selectedMonth)
  const balance = getBalance(persons, incomes, expenses, selectedMonth)
  const categoryTotals = getExpensesByCategory(expenses, selectedMonth)
  const monthlySummaries = getMonthSummaries(persons, incomes, expenses, 6)

  const savingsRate = totalIncome > 0 ? (balance / totalIncome) * 100 : 0

  return {
    totalIncome,
    totalExpenses,
    balance,
    savingsRate,
    categoryTotals,
    monthlySummaries,
    selectedMonth,
  }
}
