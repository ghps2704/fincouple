import { Expense } from '../../types'
import { ExpenseCard } from './ExpenseCard'
import { Receipt } from 'lucide-react'

interface ExpenseListProps {
  expenses: Expense[]
}

export function ExpenseList({ expenses }: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-base flex items-center justify-center">
          <Receipt size={28} className="text-slate-300 dark:text-slate-600" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Nenhum gasto encontrado
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Adicione um gasto clicando no botão acima.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col divide-y divide-border-light dark:divide-border">
      {expenses.map((expense) => (
        <ExpenseCard key={expense.id} expense={expense} />
      ))}
    </div>
  )
}
