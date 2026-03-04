import { Income } from '../../types'
import { IncomeCard } from './IncomeCard'
import { TrendingUp } from 'lucide-react'

interface IncomeListProps {
  incomes: Income[]
}

export function IncomeList({ incomes }: IncomeListProps) {
  if (incomes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-base flex items-center justify-center">
          <TrendingUp size={28} className="text-slate-300 dark:text-slate-600" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            Nenhuma renda extra cadastrada
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Adicione projetos, freelances, investimentos e outras rendas.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col divide-y divide-border-light dark:divide-border">
      {incomes.map((income) => (
        <IncomeCard key={income.id} income={income} />
      ))}
    </div>
  )
}
