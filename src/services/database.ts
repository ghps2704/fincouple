import { supabase } from './supabase'
import { Person, Expense, Income, Goal, ExpenseCategory } from '../types'

// ── Auth helper ───────────────────────────────────────────────────────────────

async function uid(): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession()
  const id = session?.user?.id
  if (!id) throw new Error('Usuário não autenticado')
  return id
}

// ── Converters (snake_case DB ↔ camelCase App) ─────────────────────────────────

function toExpense(row: Record<string, unknown>): Expense {
  return {
    id: row.id as string,
    description: row.description as string,
    amount: row.amount as number,
    category: row.category as Expense['category'],
    owner: row.owner as Expense['owner'],
    type: row.type as Expense['type'],
    month: row.month as string,
    installments: row.installments != null ? (row.installments as number) : undefined,
    createdAt: row.created_at as string,
  }
}

function toIncome(row: Record<string, unknown>): Income {
  return {
    id: row.id as string,
    description: row.description as string,
    amount: row.amount as number,
    category: row.category as Income['category'],
    person: row.person as Income['person'],
    type: row.type as Income['type'],
    month: row.month as string,
    createdAt: row.created_at as string,
  }
}

function toGoal(row: Record<string, unknown>): Goal {
  return {
    id: row.id as string,
    name: row.name as string,
    description: row.description as string | undefined,
    targetAmount: row.target_amount as number,
    currentAmount: row.current_amount as number,
    targetDate: row.target_date as string,
    assignedTo: row.assigned_to as Goal['assignedTo'],
    createdAt: row.created_at as string,
  }
}

// ── Database helpers ───────────────────────────────────────────────────────────

export const db = {
  persons: {
    fetch: async (): Promise<Person[]> => {
      const { data, error } = await supabase.from('persons').select('*')
      if (error) throw error
      return (data ?? []).map((r) => ({
        id: r.id as Person['id'],
        name: r.name as string,
        netMonthlySalary: r.net_monthly_salary as number,
      }))
    },
    upsert: async (person: Person) => {
      const userId = await uid()
      return supabase.from('persons').upsert({
        id: person.id,
        user_id: userId,
        name: person.name,
        net_monthly_salary: person.netMonthlySalary,
      })
    },
    upsertMany: async (persons: Person[]) => {
      const userId = await uid()
      return supabase.from('persons').upsert(
        persons.map((p) => ({
          id: p.id,
          user_id: userId,
          name: p.name,
          net_monthly_salary: p.netMonthlySalary,
        })),
      )
    },
  },

  expenses: {
    fetch: async (): Promise<Expense[]> => {
      const { data, error } = await supabase.from('expenses').select('*')
      if (error) throw error
      return (data ?? []).map(toExpense)
    },
    insert: async (expense: Expense) => {
      const userId = await uid()
      return supabase.from('expenses').insert({
        id: expense.id,
        user_id: userId,
        description: expense.description,
        amount: expense.amount,
        category: expense.category,
        owner: expense.owner,
        type: expense.type,
        month: expense.month,
        installments: expense.installments ?? null,
        created_at: expense.createdAt,
      })
    },
    insertMany: async (expenses: Expense[]) => {
      if (expenses.length === 0) return { error: null }
      const userId = await uid()
      return supabase.from('expenses').insert(
        expenses.map((e) => ({
          id: e.id,
          user_id: userId,
          description: e.description,
          amount: e.amount,
          category: e.category,
          owner: e.owner,
          type: e.type,
          month: e.month,
          installments: e.installments ?? null,
          created_at: e.createdAt,
        })),
      )
    },
    update: async (id: string, patch: Partial<Omit<Expense, 'id' | 'createdAt'>>) => {
      const dbPatch: Record<string, unknown> = {}
      if (patch.description !== undefined) dbPatch.description = patch.description
      if (patch.amount !== undefined) dbPatch.amount = patch.amount
      if (patch.category !== undefined) dbPatch.category = patch.category
      if (patch.owner !== undefined) dbPatch.owner = patch.owner
      if (patch.type !== undefined) dbPatch.type = patch.type
      if (patch.month !== undefined) dbPatch.month = patch.month
      if ('installments' in patch) dbPatch.installments = patch.installments ?? null
      return supabase.from('expenses').update(dbPatch).eq('id', id)
    },
    delete: async (id: string) => {
      return supabase.from('expenses').delete().eq('id', id)
    },
  },

  incomes: {
    fetch: async (): Promise<Income[]> => {
      const { data, error } = await supabase.from('incomes').select('*')
      if (error) throw error
      return (data ?? []).map(toIncome)
    },
    insert: async (income: Income) => {
      const userId = await uid()
      return supabase.from('incomes').insert({
        id: income.id,
        user_id: userId,
        description: income.description,
        amount: income.amount,
        category: income.category,
        person: income.person,
        type: income.type,
        month: income.month,
        created_at: income.createdAt,
      })
    },
    insertMany: async (incomes: Income[]) => {
      if (incomes.length === 0) return { error: null }
      const userId = await uid()
      return supabase.from('incomes').insert(
        incomes.map((i) => ({
          id: i.id,
          user_id: userId,
          description: i.description,
          amount: i.amount,
          category: i.category,
          person: i.person,
          type: i.type,
          month: i.month,
          created_at: i.createdAt,
        })),
      )
    },
    update: async (id: string, patch: Partial<Omit<Income, 'id' | 'createdAt'>>) => {
      const dbPatch: Record<string, unknown> = {}
      if (patch.description !== undefined) dbPatch.description = patch.description
      if (patch.amount !== undefined) dbPatch.amount = patch.amount
      if (patch.category !== undefined) dbPatch.category = patch.category
      if (patch.person !== undefined) dbPatch.person = patch.person
      if (patch.type !== undefined) dbPatch.type = patch.type
      if (patch.month !== undefined) dbPatch.month = patch.month
      return supabase.from('incomes').update(dbPatch).eq('id', id)
    },
    delete: async (id: string) => {
      return supabase.from('incomes').delete().eq('id', id)
    },
  },

  goals: {
    fetch: async (): Promise<Goal[]> => {
      const { data, error } = await supabase.from('goals').select('*')
      if (error) throw error
      return (data ?? []).map(toGoal)
    },
    insert: async (goal: Goal) => {
      const userId = await uid()
      return supabase.from('goals').insert({
        id: goal.id,
        user_id: userId,
        name: goal.name,
        description: goal.description ?? null,
        target_amount: goal.targetAmount,
        current_amount: goal.currentAmount,
        target_date: goal.targetDate,
        assigned_to: goal.assignedTo,
        created_at: goal.createdAt,
      })
    },
    insertMany: async (goals: Goal[]) => {
      if (goals.length === 0) return { error: null }
      const userId = await uid()
      return supabase.from('goals').insert(
        goals.map((g) => ({
          id: g.id,
          user_id: userId,
          name: g.name,
          description: g.description ?? null,
          target_amount: g.targetAmount,
          current_amount: g.currentAmount,
          target_date: g.targetDate,
          assigned_to: g.assignedTo,
          created_at: g.createdAt,
        })),
      )
    },
    update: async (id: string, patch: Partial<Omit<Goal, 'id' | 'createdAt'>>) => {
      const dbPatch: Record<string, unknown> = {}
      if (patch.name !== undefined) dbPatch.name = patch.name
      if ('description' in patch) dbPatch.description = patch.description ?? null
      if (patch.targetAmount !== undefined) dbPatch.target_amount = patch.targetAmount
      if (patch.currentAmount !== undefined) dbPatch.current_amount = patch.currentAmount
      if (patch.targetDate !== undefined) dbPatch.target_date = patch.targetDate
      if (patch.assignedTo !== undefined) dbPatch.assigned_to = patch.assignedTo
      return supabase.from('goals').update(dbPatch).eq('id', id)
    },
    delete: async (id: string) => {
      return supabase.from('goals').delete().eq('id', id)
    },
  },

  budgets: {
    fetch: async (): Promise<Partial<Record<ExpenseCategory, number>>> => {
      const { data, error } = await supabase.from('budgets').select('*')
      if (error) throw error
      const result: Partial<Record<ExpenseCategory, number>> = {}
      for (const row of data ?? []) {
        result[row.category as ExpenseCategory] = row.amount as number
      }
      return result
    },
    upsert: async (category: ExpenseCategory, amount: number) => {
      const userId = await uid()
      return supabase.from('budgets').upsert({ user_id: userId, category, amount })
    },
    upsertMany: async (budgets: Partial<Record<ExpenseCategory, number>>) => {
      const entries = Object.entries(budgets)
      if (entries.length === 0) return { error: null }
      const userId = await uid()
      return supabase
        .from('budgets')
        .upsert(entries.map(([category, amount]) => ({ user_id: userId, category, amount })))
    },
    delete: async (category: ExpenseCategory) => {
      return supabase.from('budgets').delete().eq('category', category)
    },
  },
}
