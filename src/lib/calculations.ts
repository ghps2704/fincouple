import {
  Person,
  Expense,
  Income,
  Goal,
  GoalProgress,
  MonthSummary,
  CategoryTotal,
  SplitResult,
  ExpenseOwner,
  CATEGORY_LABELS,
  CATEGORY_COLORS,
} from '../types'
import { lastNMonths, monthsUntil, addMonths } from './formatters'

// ── Extra Income ──────────────────────────────────────────────────────────────

/** Retorna as rendas extras que se aplicam ao mês dado (igual à lógica de gastos). */
export function getIncomesForMonth(incomes: Income[], month: string): Income[] {
  return incomes.filter((i) => i.type === 'recurring' || i.month === month)
}

export function getExtraIncomeTotal(
  incomes: Income[],
  month: string,
  person?: 'person1' | 'person2',
): number {
  return getIncomesForMonth(incomes, month)
    .filter((i) => !person || i.person === person)
    .reduce((sum, i) => sum + i.amount, 0)
}

export function getPersonTotalIncome(
  persons: [Person, Person],
  incomes: Income[],
  month: string,
  person: 'person1' | 'person2',
): number {
  const idx = person === 'person1' ? 0 : 1
  return persons[idx].netMonthlySalary + getExtraIncomeTotal(incomes, month, person)
}

export function getTotalIncome(
  persons: [Person, Person],
  incomes: Income[],
  month: string,
): number {
  return (
    getPersonTotalIncome(persons, incomes, month, 'person1') +
    getPersonTotalIncome(persons, incomes, month, 'person2')
  )
}

// ── Expenses ─────────────────────────────────────────────────────────────────

/**
 * Retorna todos os gastos que se aplicam ao mês dado.
 * - Recorrentes se aplicam a todos os meses.
 * - Únicos só se aplicam ao mês em que foram inseridos.
 * - Parcelados se aplicam do mês inicial até (mês inicial + parcelas - 1).
 */
export function getExpensesForMonth(expenses: Expense[], month: string): Expense[] {
  return expenses.filter((e) => {
    if (e.type === 'recurring') return true
    if (e.type === 'one-time') return e.month === month
    if (e.type === 'installment') {
      const endMonth = addMonths(e.month, (e.installments ?? 1) - 1)
      return e.month <= month && month <= endMonth
    }
    return false
  })
}

export function getTotalExpenses(
  expenses: Expense[],
  month: string,
  owner?: ExpenseOwner,
): number {
  return getExpensesForMonth(expenses, month)
    .filter((e) => !owner || e.owner === owner || (owner === 'shared' && e.owner === 'shared'))
    .reduce((sum, e) => sum + e.amount, 0)
}

export function getBalance(
  persons: [Person, Person],
  incomes: Income[],
  expenses: Expense[],
  month: string,
): number {
  return getTotalIncome(persons, incomes, month) - getTotalExpenses(expenses, month)
}

// ── Categories ───────────────────────────────────────────────────────────────

export function getExpensesByCategory(
  expenses: Expense[],
  month: string,
): CategoryTotal[] {
  const monthExpenses = getExpensesForMonth(expenses, month)
  const total = monthExpenses.reduce((sum, e) => sum + e.amount, 0)

  const map = new Map<string, number>()
  for (const e of monthExpenses) {
    map.set(e.category, (map.get(e.category) ?? 0) + e.amount)
  }

  return Array.from(map.entries())
    .map(([cat, amount]) => ({
      category: cat as CategoryTotal['category'],
      label: CATEGORY_LABELS[cat as CategoryTotal['category']],
      total: amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
      color: CATEGORY_COLORS[cat as CategoryTotal['category']],
    }))
    .sort((a, b) => b.total - a.total)
}

// ── Monthly Summaries ────────────────────────────────────────────────────────

export function getMonthSummaries(
  persons: [Person, Person],
  incomes: Income[],
  expenses: Expense[],
  monthCount = 6,
): MonthSummary[] {
  return lastNMonths(monthCount).map((month) => {
    const totalIncome = getTotalIncome(persons, incomes, month)
    const totalExpenses = getTotalExpenses(expenses, month)
    return {
      month,
      totalIncome,
      totalExpenses,
      savings: totalIncome - totalExpenses,
    }
  })
}

// ── Split / Acerto de contas ──────────────────────────────────────────────────

/**
 * Calcula quanto cada pessoa ganhou, gastou e o quanto precisa transferir
 * para equalizar os saldos, distribuindo os gastos compartilhados
 * proporcionalmente à renda de cada um.
 */
export function computeSplit(
  persons: [Person, Person],
  incomes: Income[],
  expenses: Expense[],
  month: string,
): SplitResult {
  const person1Income = getPersonTotalIncome(persons, incomes, month, 'person1')
  const person2Income = getPersonTotalIncome(persons, incomes, month, 'person2')
  const totalIncome = person1Income + person2Income

  const monthExpenses = getExpensesForMonth(expenses, month)
  const person1Expenses = monthExpenses
    .filter((e) => e.owner === 'person1')
    .reduce((s, e) => s + e.amount, 0)
  const person2Expenses = monthExpenses
    .filter((e) => e.owner === 'person2')
    .reduce((s, e) => s + e.amount, 0)
  const sharedExpenses = monthExpenses
    .filter((e) => e.owner === 'shared')
    .reduce((s, e) => s + e.amount, 0)

  // Distribui gastos compartilhados proporcionalmente à renda
  const p1Ratio = totalIncome > 0 ? person1Income / totalIncome : 0.5
  const p2Ratio = totalIncome > 0 ? person2Income / totalIncome : 0.5

  const person1Net = person1Income - person1Expenses - sharedExpenses * p1Ratio
  const person2Net = person2Income - person2Expenses - sharedExpenses * p2Ratio

  const diff = person1Net - person2Net
  const transferAmount = Math.abs(diff) / 2
  const transferFrom: SplitResult['transferFrom'] =
    Math.abs(diff) < 0.01 ? null : diff > 0 ? 'person1' : 'person2'

  return {
    person1Income,
    person2Income,
    person1Expenses,
    person2Expenses,
    sharedExpenses,
    person1Net,
    person2Net,
    transferAmount,
    transferFrom,
  }
}

// ── Goals ────────────────────────────────────────────────────────────────────

export function computeGoalProgress(
  goal: Goal,
  persons: [Person, Person],
  incomes: Income[],
  month: string,
): GoalProgress {
  const monthsRemaining = monthsUntil(goal.targetDate)
  const remaining = goal.targetAmount - goal.currentAmount
  const monthlyContributionNeeded =
    monthsRemaining > 0 ? remaining / monthsRemaining : remaining

  const percentComplete =
    goal.targetAmount > 0
      ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
      : 0

  // Considera no prazo se o progresso % >= % do tempo já decorrido
  const created = new Date(goal.createdAt)
  const target = new Date(goal.targetDate)
  const now = new Date()
  const totalDays = (target.getTime() - created.getTime()) / 86_400_000
  const elapsedDays = (now.getTime() - created.getTime()) / 86_400_000
  const timeElapsedPercent = totalDays > 0 ? (elapsedDays / totalDays) * 100 : 0
  const isOnTrack = percentComplete >= timeElapsedPercent

  // Calcula renda mensal disponível para quem foi atribuído
  const getOwnerIncome = (owner: ExpenseOwner): number => {
    if (owner === 'person1') return getPersonTotalIncome(persons, incomes, month, 'person1')
    if (owner === 'person2') return getPersonTotalIncome(persons, incomes, month, 'person2')
    return getTotalIncome(persons, incomes, month)
  }

  const availableIncome = getOwnerIncome(goal.assignedTo)

  return {
    goal,
    monthsRemaining,
    monthlyContributionNeeded,
    percentComplete,
    isOnTrack: isOnTrack || monthlyContributionNeeded <= availableIncome * 0.5,
  }
}
