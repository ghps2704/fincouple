import { ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react'
import { useDashboardData } from '../hooks/useDashboardData'
import { useAppStore } from '../store/useAppStore'
import { SummaryCards } from '../components/dashboard/SummaryCards'
import { CategoryPieChart } from '../components/dashboard/CategoryPieChart'
import { MonthlyBarChart } from '../components/dashboard/MonthlyBarChart'
import { SavingsTrendLine } from '../components/dashboard/SavingsTrendLine'
import { SplitSummary } from '../components/dashboard/SplitSummary'
import { formatMonth, addMonths } from '../lib/formatters'
import { computeSplit } from '../lib/calculations'

export function DashboardPage() {
  const {
    totalIncome,
    totalExpenses,
    balance,
    savingsRate,
    categoryTotals,
    monthlySummaries,
    selectedMonth,
  } = useDashboardData()

  const setSelectedMonth = useAppStore((s) => s.setSelectedMonth)
  const persons = useAppStore((s) => s.persons)
  const expenses = useAppStore((s) => s.expenses)
  const incomes = useAppStore((s) => s.incomes)

  const noSalaryConfigured = persons[0].netMonthlySalary === 0 && persons[1].netMonthlySalary === 0

  const split = computeSplit(persons, incomes, expenses, selectedMonth)

  return (
    <div className="flex flex-col gap-5">
      {/* Warning: no salary */}
      {noSalaryConfigured && (
        <div className="flex items-center gap-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700/50 rounded-xl px-4 py-3">
          <AlertTriangle size={16} className="text-amber-500 shrink-0" />
          <p className="text-sm text-amber-700 dark:text-amber-400">
            Configure o salário de cada pessoa em{' '}
            <a href="/profiles" className="font-semibold underline">Perfis</a>{' '}
            para ver os dados corretamente.
          </p>
        </div>
      )}

      {/* Month selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 md:hidden">Dashboard</h2>
        <div className="flex items-center gap-2 mx-auto">
          <button
            onClick={() => setSelectedMonth(addMonths(selectedMonth, -1))}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 capitalize min-w-36 text-center">
            {formatMonth(selectedMonth)}
          </span>
          <button
            onClick={() => setSelectedMonth(addMonths(selectedMonth, 1))}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <SummaryCards
        totalIncome={totalIncome}
        totalExpenses={totalExpenses}
        balance={balance}
        savingsRate={savingsRate}
      />

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <CategoryPieChart data={categoryTotals} />
        <MonthlyBarChart data={monthlySummaries} />
      </div>

      {/* Savings trend + Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SavingsTrendLine data={monthlySummaries} />
        <SplitSummary split={split} />
      </div>
    </div>
  )
}
