import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { AppState, Person, Expense, Income, Goal, ExpenseOwner, ExpenseCategory } from '../types'
import { currentMonth } from '../lib/formatters'
import { db } from '../services/database'
import toast from 'react-hot-toast'

// ── Helpers ──────────────────────────────────────────────────────────────────

function uuid(): string {
  return crypto.randomUUID()
}

// ── Store Interface ───────────────────────────────────────────────────────────

interface AppStore extends AppState {
  // Inicialização (chamado pelo useInitialData após login)
  setData: (data: Partial<Pick<AppState, 'persons' | 'expenses' | 'incomes' | 'goals' | 'budgets'>>) => void

  // Persons
  updatePerson: (id: Person['id'], patch: Partial<Omit<Person, 'id'>>) => Promise<void>

  // Expenses
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => Promise<void>
  updateExpense: (id: string, patch: Partial<Omit<Expense, 'id' | 'createdAt'>>) => Promise<void>
  deleteExpense: (id: string) => Promise<void>

  // Incomes
  addIncome: (income: Omit<Income, 'id' | 'createdAt'>) => Promise<void>
  updateIncome: (id: string, patch: Partial<Omit<Income, 'id' | 'createdAt'>>) => Promise<void>
  deleteIncome: (id: string) => Promise<void>

  // Goals
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => Promise<void>
  updateGoal: (id: string, patch: Partial<Omit<Goal, 'id' | 'createdAt'>>) => Promise<void>
  deleteGoal: (id: string) => Promise<void>
  contributeToGoal: (id: string, amount: number) => Promise<void>

  // Budgets
  setBudget: (category: ExpenseCategory, amount: number | null) => Promise<void>

  // UI (persisted locally)
  setTheme: (theme: 'dark' | 'light') => void
  setSelectedMonth: (month: string) => void
  setApiKey: (key: string | null) => void
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ── Initial State ──────────────────────────────────────────────────────
      persons: [
        { id: 'person1', name: 'Eu', netMonthlySalary: 0 },
        { id: 'person2', name: 'Namorada', netMonthlySalary: 0 },
      ],
      expenses: [],
      incomes: [],
      goals: [],
      budgets: {},
      theme: 'dark',
      selectedMonth: currentMonth(),
      geminiApiKey: undefined,

      // ── Inicialização ──────────────────────────────────────────────────────
      setData: (data) => set(data),

      // ── Person Actions ─────────────────────────────────────────────────────
      updatePerson: async (id, patch) => {
        const prev = get().persons
        set((state) => ({
          persons: state.persons.map((p) =>
            p.id === id ? { ...p, ...patch } : p,
          ) as [Person, Person],
        }))
        const updated = get().persons.find((p) => p.id === id)!
        const { error } = await db.persons.upsert(updated)
        if (error) {
          set({ persons: prev })
          toast.error('Erro ao salvar. Tente novamente.')
        }
      },

      // ── Expense Actions ────────────────────────────────────────────────────
      addExpense: async (expense) => {
        const newExpense: Expense = { ...expense, id: uuid(), createdAt: new Date().toISOString() }
        set((state) => ({ expenses: [...state.expenses, newExpense] }))
        const { error } = await db.expenses.insert(newExpense)
        if (error) {
          set((state) => ({ expenses: state.expenses.filter((e) => e.id !== newExpense.id) }))
          toast.error('Erro ao salvar gasto.')
        }
      },

      updateExpense: async (id, patch) => {
        const prev = get().expenses
        set((state) => ({
          expenses: state.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        }))
        const { error } = await db.expenses.update(id, patch)
        if (error) {
          set({ expenses: prev })
          toast.error('Erro ao atualizar gasto.')
        }
      },

      deleteExpense: async (id) => {
        const prev = get().expenses
        set((state) => ({ expenses: state.expenses.filter((e) => e.id !== id) }))
        const { error } = await db.expenses.delete(id)
        if (error) {
          set({ expenses: prev })
          toast.error('Erro ao remover gasto.')
        }
      },

      // ── Income Actions ─────────────────────────────────────────────────────
      addIncome: async (income) => {
        const newIncome: Income = { ...income, id: uuid(), createdAt: new Date().toISOString() }
        set((state) => ({ incomes: [...state.incomes, newIncome] }))
        const { error } = await db.incomes.insert(newIncome)
        if (error) {
          set((state) => ({ incomes: state.incomes.filter((i) => i.id !== newIncome.id) }))
          toast.error('Erro ao salvar renda.')
        }
      },

      updateIncome: async (id, patch) => {
        const prev = get().incomes
        set((state) => ({
          incomes: state.incomes.map((i) => (i.id === id ? { ...i, ...patch } : i)),
        }))
        const { error } = await db.incomes.update(id, patch)
        if (error) {
          set({ incomes: prev })
          toast.error('Erro ao atualizar renda.')
        }
      },

      deleteIncome: async (id) => {
        const prev = get().incomes
        set((state) => ({ incomes: state.incomes.filter((i) => i.id !== id) }))
        const { error } = await db.incomes.delete(id)
        if (error) {
          set({ incomes: prev })
          toast.error('Erro ao remover renda.')
        }
      },

      // ── Goal Actions ───────────────────────────────────────────────────────
      addGoal: async (goal) => {
        const newGoal: Goal = { ...goal, id: uuid(), createdAt: new Date().toISOString() }
        set((state) => ({ goals: [...state.goals, newGoal] }))
        const { error } = await db.goals.insert(newGoal)
        if (error) {
          set((state) => ({ goals: state.goals.filter((g) => g.id !== newGoal.id) }))
          toast.error('Erro ao salvar meta.')
        }
      },

      updateGoal: async (id, patch) => {
        const prev = get().goals
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        }))
        const { error } = await db.goals.update(id, patch)
        if (error) {
          set({ goals: prev })
          toast.error('Erro ao atualizar meta.')
        }
      },

      deleteGoal: async (id) => {
        const prev = get().goals
        set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }))
        const { error } = await db.goals.delete(id)
        if (error) {
          set({ goals: prev })
          toast.error('Erro ao remover meta.')
        }
      },

      contributeToGoal: async (id, amount) => {
        const prev = get().goals
        const goal = prev.find((g) => g.id === id)
        if (!goal) return
        const newAmount = Math.min(goal.targetAmount, goal.currentAmount + amount)
        set((state) => ({
          goals: state.goals.map((g) => (g.id === id ? { ...g, currentAmount: newAmount } : g)),
        }))
        const { error } = await db.goals.update(id, { currentAmount: newAmount })
        if (error) {
          set({ goals: prev })
          toast.error('Erro ao contribuir para meta.')
        }
      },

      // ── Budget Actions ─────────────────────────────────────────────────────
      setBudget: async (category, amount) => {
        const prev = get().budgets
        set((state) => {
          const budgets = { ...state.budgets }
          if (amount === null) {
            delete budgets[category]
          } else {
            budgets[category] = amount
          }
          return { budgets }
        })
        const { error } =
          amount === null
            ? await db.budgets.delete(category)
            : await db.budgets.upsert(category, amount)
        if (error) {
          set({ budgets: prev })
          toast.error('Erro ao salvar orçamento.')
        }
      },

      // ── UI Actions (persistidos apenas localmente) ─────────────────────────
      setTheme: (theme) => set({ theme }),
      setSelectedMonth: (selectedMonth) => set({ selectedMonth }),
      setApiKey: (key) => set({ geminiApiKey: key ?? undefined }),
    }),
    {
      name: 'finapp-ui',
      storage: createJSONStorage(() => localStorage),
      // Persiste apenas preferências de UI, não os dados do Supabase
      partialize: (state) => ({
        theme: state.theme,
        selectedMonth: state.selectedMonth,
        geminiApiKey: state.geminiApiKey,
      }),
    },
  ),
)

// ── Selectors ─────────────────────────────────────────────────────────────────

export const selectPersons = (s: AppStore) => s.persons
export const selectExpenses = (s: AppStore) => s.expenses
export const selectIncomes = (s: AppStore) => s.incomes
export const selectGoals = (s: AppStore) => s.goals
export const selectTheme = (s: AppStore) => s.theme
export const selectSelectedMonth = (s: AppStore) => s.selectedMonth

export const selectOwnerLabel = (
  s: AppStore,
  owner: ExpenseOwner,
): string => {
  if (owner === 'person1') return s.persons[0].name
  if (owner === 'person2') return s.persons[1].name
  return 'Compartilhado'
}
