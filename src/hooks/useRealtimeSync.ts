import { useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '../services/supabase'
import { useAppStore } from '../store/useAppStore'
import { Expense, Income, Goal, Person, ExpenseCategory } from '../types'

// ── Converters (duplicados de database.ts para evitar import circular) ─────────

function rowToExpense(row: Record<string, unknown>): Expense {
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

function rowToIncome(row: Record<string, unknown>): Income {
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

function rowToGoal(row: Record<string, unknown>): Goal {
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

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useRealtimeSync(user: User | null) {
  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel(`db-changes-${user.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'expenses' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const e = rowToExpense(payload.new as Record<string, unknown>)
            useAppStore.setState((s) => ({
              expenses: s.expenses.some((x) => x.id === e.id)
                ? s.expenses
                : [...s.expenses, e],
            }))
          } else if (payload.eventType === 'UPDATE') {
            const e = rowToExpense(payload.new as Record<string, unknown>)
            useAppStore.setState((s) => ({
              expenses: s.expenses.map((x) => (x.id === e.id ? e : x)),
            }))
          } else if (payload.eventType === 'DELETE') {
            const id = (payload.old as Record<string, unknown>).id as string
            useAppStore.setState((s) => ({
              expenses: s.expenses.filter((x) => x.id !== id),
            }))
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incomes' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const i = rowToIncome(payload.new as Record<string, unknown>)
            useAppStore.setState((s) => ({
              incomes: s.incomes.some((x) => x.id === i.id)
                ? s.incomes
                : [...s.incomes, i],
            }))
          } else if (payload.eventType === 'UPDATE') {
            const i = rowToIncome(payload.new as Record<string, unknown>)
            useAppStore.setState((s) => ({
              incomes: s.incomes.map((x) => (x.id === i.id ? i : x)),
            }))
          } else if (payload.eventType === 'DELETE') {
            const id = (payload.old as Record<string, unknown>).id as string
            useAppStore.setState((s) => ({
              incomes: s.incomes.filter((x) => x.id !== id),
            }))
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'goals' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const g = rowToGoal(payload.new as Record<string, unknown>)
            useAppStore.setState((s) => ({
              goals: s.goals.some((x) => x.id === g.id)
                ? s.goals
                : [...s.goals, g],
            }))
          } else if (payload.eventType === 'UPDATE') {
            const g = rowToGoal(payload.new as Record<string, unknown>)
            useAppStore.setState((s) => ({
              goals: s.goals.map((x) => (x.id === g.id ? g : x)),
            }))
          } else if (payload.eventType === 'DELETE') {
            const id = (payload.old as Record<string, unknown>).id as string
            useAppStore.setState((s) => ({
              goals: s.goals.filter((x) => x.id !== id),
            }))
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'persons' },
        (payload) => {
          if (payload.eventType === 'UPDATE' || payload.eventType === 'INSERT') {
            const row = payload.new as Record<string, unknown>
            const p: Person = {
              id: row.id as Person['id'],
              name: row.name as string,
              netMonthlySalary: row.net_monthly_salary as number,
            }
            useAppStore.setState((s) => ({
              persons: s.persons.map((x) => (x.id === p.id ? p : x)) as [Person, Person],
            }))
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'budgets' },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const row = payload.new as Record<string, unknown>
            const category = row.category as ExpenseCategory
            const amount = row.amount as number
            useAppStore.setState((s) => ({
              budgets: { ...s.budgets, [category]: amount },
            }))
          } else if (payload.eventType === 'DELETE') {
            const row = payload.old as Record<string, unknown>
            const category = row.category as ExpenseCategory
            useAppStore.setState((s) => {
              const budgets = { ...s.budgets }
              delete budgets[category]
              return { budgets }
            })
          }
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user?.id])
}
