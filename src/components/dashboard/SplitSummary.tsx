import { ArrowRight, ArrowLeftRight } from 'lucide-react'
import { SplitResult } from '../../types'
import { Card } from '../ui/Card'
import { formatCurrency } from '../../lib/formatters'
import { useAppStore } from '../../store/useAppStore'

interface SplitSummaryProps {
  split: SplitResult
}

export function SplitSummary({ split }: SplitSummaryProps) {
  const persons = useAppStore((s) => s.persons)

  const {
    person1Income,
    person2Income,
    person1Expenses,
    person2Expenses,
    sharedExpenses,
    person1Net,
    person2Net,
    transferAmount,
    transferFrom,
  } = split

  const p1Name = persons[0].name
  const p2Name = persons[1].name

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Acerto de Contas
        </h3>
        <ArrowLeftRight size={14} className="text-slate-400" />
      </div>

      {/* Per-person breakdown */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { name: p1Name, income: person1Income, expenses: person1Expenses, net: person1Net },
          { name: p2Name, income: person2Income, expenses: person2Expenses, net: person2Net },
        ].map((p) => (
          <div key={p.name} className="bg-slate-50 dark:bg-base rounded-xl p-3 flex flex-col gap-1.5">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{p.name}</p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Renda</span>
              <span className="text-income font-medium">{formatCurrency(p.income)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Gastos próprios</span>
              <span className="text-expense font-medium">-{formatCurrency(p.expenses)}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Parte compartilhada</span>
              <span className="text-expense font-medium">
                -{formatCurrency(sharedExpenses * (p.income / (person1Income + person2Income || 1)))}
              </span>
            </div>
            <div className="h-px bg-border-light dark:bg-border my-0.5" />
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Saldo</span>
              <span className={`font-bold ${p.net >= 0 ? 'text-income' : 'text-expense'}`}>
                {p.net >= 0 ? '+' : ''}{formatCurrency(p.net)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Shared expenses info */}
      {sharedExpenses > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-400 bg-slate-50 dark:bg-base rounded-lg px-3 py-2">
          <span>Gastos compartilhados (proporcional à renda)</span>
          <span className="font-medium text-slate-600 dark:text-slate-300">{formatCurrency(sharedExpenses)}</span>
        </div>
      )}

      {/* Transfer */}
      <div className={`rounded-xl p-3 flex items-center gap-3 ${transferFrom ? 'bg-savings/10 dark:bg-savings/10' : 'bg-income/10'}`}>
        {transferFrom ? (
          <>
            <ArrowRight size={16} className="text-savings shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-savings">
                Transferência necessária
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {transferFrom === 'person1' ? p1Name : p2Name}
                {' → '}
                {transferFrom === 'person1' ? p2Name : p1Name}
              </p>
            </div>
            <span className="text-sm font-bold text-savings shrink-0">
              {formatCurrency(transferAmount)}
            </span>
          </>
        ) : (
          <p className="text-xs font-semibold text-income">
            Contas equilibradas — nenhuma transferência necessária
          </p>
        )}
      </div>
    </Card>
  )
}
