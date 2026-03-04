import { useState } from 'react'
import { Plus, Target } from 'lucide-react'
import { useGoalProgress } from '../hooks/useGoalProgress'
import { GoalCard } from '../components/goals/GoalCard'
import { GoalForm } from '../components/goals/GoalForm'
import { InsightsPanel } from '../components/goals/InsightsPanel'
import { Button } from '../components/ui/Button'
import { formatCurrency } from '../lib/formatters'

export function GoalsPage() {
  const [addOpen, setAddOpen] = useState(false)
  const goalProgressList = useGoalProgress()

  const totalSaved = goalProgressList.reduce((s, g) => s + g.goal.currentAmount, 0)
  const totalMonthlyNeeded = goalProgressList
    .filter((g) => g.percentComplete < 100)
    .reduce((s, g) => s + g.monthlyContributionNeeded, 0)

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Metas Financeiras</h2>
          <p className="text-sm text-slate-400 mt-0.5">Planeje e acompanhe seus objetivos</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
          Nova Meta
        </Button>
      </div>

      {/* Summary */}
      {goalProgressList.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white dark:bg-surface rounded-xl border border-border-light dark:border-border p-4 text-center">
            <p className="text-xs text-slate-400">Total de metas</p>
            <p className="text-2xl font-bold text-slate-700 dark:text-slate-200 mt-1">
              {goalProgressList.length}
            </p>
          </div>
          <div className="bg-white dark:bg-surface rounded-xl border border-border-light dark:border-border p-4 text-center">
            <p className="text-xs text-slate-400">Já guardado</p>
            <p className="text-xl font-bold text-income mt-1">{formatCurrency(totalSaved)}</p>
          </div>
          <div className="bg-white dark:bg-surface rounded-xl border border-border-light dark:border-border p-4 text-center">
            <p className="text-xs text-slate-400">Necessário/mês</p>
            <p className="text-xl font-bold text-savings mt-1">{formatCurrency(totalMonthlyNeeded)}</p>
          </div>
        </div>
      )}

      {/* Goals grid */}
      {goalProgressList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <div className="w-20 h-20 rounded-2xl bg-savings/10 flex items-center justify-center">
            <Target size={36} className="text-savings/60" />
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-slate-500 dark:text-slate-400">
              Nenhuma meta criada ainda
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Crie sua primeira meta financeira e comece a planejar o futuro!
            </p>
          </div>
          <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
            Criar Primeira Meta
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {goalProgressList.map((gp) => (
            <GoalCard key={gp.goal.id} progress={gp} />
          ))}
        </div>
      )}

      {/* AI Insights */}
      <InsightsPanel />

      <GoalForm isOpen={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
