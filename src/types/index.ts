// ── Enums / Union Types ──────────────────────────────────────────────────────

export type ExpenseOwner = 'person1' | 'person2' | 'shared'

export type ExpenseType = 'recurring' | 'one-time' | 'installment'

export type ExpenseCategory =
  | 'housing'       // Moradia
  | 'food'          // Alimentação
  | 'transport'     // Transporte
  | 'health'        // Saúde
  | 'education'     // Educação
  | 'leisure'       // Lazer
  | 'subscriptions' // Assinaturas
  | 'clothing'      // Vestuário
  | 'other'         // Outros

export type IncomeCategory =
  | 'freelance'     // Freelance / Projeto
  | 'investment'    // Investimentos
  | 'bonus'         // Bônus / Premiação
  | 'rental'        // Aluguel
  | 'other'         // Outros

// ── Core Models ──────────────────────────────────────────────────────────────

export interface Person {
  id: 'person1' | 'person2'
  name: string
  netMonthlySalary: number
}

export interface Expense {
  id: string
  description: string
  amount: number           // sempre positivo, em BRL
  category: ExpenseCategory
  owner: ExpenseOwner
  type: ExpenseType
  month: string            // "YYYY-MM" — mês inicial (one-time/installment) ou irrelevante (recurring)
  installments?: number    // apenas para type='installment': número total de parcelas
  createdAt: string        // ISO datetime
}

export interface Income {
  id: string
  description: string
  amount: number           // sempre positivo, em BRL
  category: IncomeCategory
  person: 'person1' | 'person2'
  type: 'recurring' | 'one-time' // recurring = todo mês; one-time = só no mês especificado
  month: string            // "YYYY-MM"
  createdAt: string
}

export interface Goal {
  id: string
  name: string
  description?: string
  targetAmount: number
  currentAmount: number
  targetDate: string       // "YYYY-MM-DD"
  assignedTo: ExpenseOwner
  createdAt: string
}

// ── Computed / Derived (nunca armazenados) ───────────────────────────────────

export interface GoalProgress {
  goal: Goal
  monthsRemaining: number
  monthlyContributionNeeded: number
  percentComplete: number
  isOnTrack: boolean
}

export interface MonthSummary {
  month: string            // "YYYY-MM"
  totalIncome: number
  totalExpenses: number
  savings: number
}

export interface CategoryTotal {
  category: ExpenseCategory
  label: string
  total: number
  percentage: number
  color: string
}

export interface SplitResult {
  person1Income: number
  person2Income: number
  person1Expenses: number
  person2Expenses: number
  sharedExpenses: number
  person1Net: number
  person2Net: number
  transferAmount: number
  transferFrom: 'person1' | 'person2' | null
}

// ── App State ────────────────────────────────────────────────────────────────

export interface AppState {
  persons: [Person, Person]
  expenses: Expense[]
  incomes: Income[]
  goals: Goal[]
  budgets: Partial<Record<ExpenseCategory, number>>
  theme: 'dark' | 'light'
  selectedMonth: string    // "YYYY-MM"
  geminiApiKey?: string    // guardada apenas no localStorage local
}

// ── Labels / Maps ────────────────────────────────────────────────────────────

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  housing: 'Moradia',
  food: 'Alimentação',
  transport: 'Transporte',
  health: 'Saúde',
  education: 'Educação',
  leisure: 'Lazer',
  subscriptions: 'Assinaturas',
  clothing: 'Vestuário',
  other: 'Outros',
}

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  housing: '#6366f1',
  food: '#f59e0b',
  transport: '#3b82f6',
  health: '#10b981',
  education: '#8b5cf6',
  leisure: '#ec4899',
  subscriptions: '#06b6d4',
  clothing: '#f97316',
  other: '#6b7280',
}

export const OWNER_LABELS: Record<ExpenseOwner, string> = {
  person1: 'Pessoa 1',
  person2: 'Pessoa 2',
  shared: 'Compartilhado',
}

export const TYPE_LABELS: Record<ExpenseType, string> = {
  recurring: 'Recorrente',
  'one-time': 'Única vez',
  'installment': 'Parcelado',
}

export const INCOME_CATEGORY_LABELS: Record<IncomeCategory, string> = {
  freelance: 'Freelance / Projeto',
  investment: 'Investimentos',
  bonus: 'Bônus / Premiação',
  rental: 'Aluguel',
  other: 'Outros',
}

export const INCOME_CATEGORY_COLORS: Record<IncomeCategory, string> = {
  freelance: '#6366f1',
  investment: '#f59e0b',
  bonus: '#3b82f6',
  rental: '#8b5cf6',
  other: '#6b7280',
}
