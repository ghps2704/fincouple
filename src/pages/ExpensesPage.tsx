import { useState } from 'react'
import { Plus, ChevronLeft, ChevronRight, Download, SlidersHorizontal } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { ExpenseFilters } from '../components/expenses/ExpenseFilters'
import { ExpenseList } from '../components/expenses/ExpenseList'
import { ExpenseForm } from '../components/expenses/ExpenseForm'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ProgressBar } from '../components/ui/ProgressBar'
import { getExpensesForMonth, getTotalExpenses } from '../lib/calculations'
import { formatCurrency, formatMonth, addMonths } from '../lib/formatters'
import { ExpenseCategory, ExpenseOwner, CATEGORY_LABELS, CATEGORY_COLORS } from '../types'

interface FiltersState {
  owner: ExpenseOwner | 'all'
  category: ExpenseCategory | 'all'
  type: 'all' | 'recurring' | 'one-time'
}

export function ExpensesPage() {
  const expenses = useAppStore((s) => s.expenses)
  const budgets = useAppStore((s) => s.budgets)
  const setBudget = useAppStore((s) => s.setBudget)
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  const setSelectedMonth = useAppStore((s) => s.setSelectedMonth)

  const [addOpen, setAddOpen] = useState(false)
  const [showBudgets, setShowBudgets] = useState(false)
  const [filters, setFilters] = useState<FiltersState>({
    owner: 'all',
    category: 'all',
    type: 'all',
  })

  const monthExpenses = getExpensesForMonth(expenses, selectedMonth)

  const filtered = monthExpenses.filter((e) => {
    if (filters.owner !== 'all' && e.owner !== filters.owner) return false
    if (filters.category !== 'all' && e.category !== filters.category) return false
    if (filters.type !== 'all' && e.type !== filters.type) return false
    return true
  })

  const totalFiltered = filtered.reduce((s, e) => s + e.amount, 0)
  const totalMonth = getTotalExpenses(expenses, selectedMonth)

  // Spending by category for budget view
  const spendingByCategory = monthExpenses.reduce<Partial<Record<ExpenseCategory, number>>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount
    return acc
  }, {})

  const handleExportCSV = () => {
    const headers = ['Descrição', 'Valor', 'Categoria', 'Responsável', 'Tipo', 'Mês']
    const rows = monthExpenses.map((e) => [
      e.description,
      e.amount.toFixed(2),
      CATEGORY_LABELS[e.category],
      e.owner,
      e.type === 'recurring' ? 'Recorrente' : 'Único',
      e.month,
    ])
    const csv = [headers, ...rows].map((r) => r.join(';')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gastos-${selectedMonth}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Gastos</h2>
          <p className="text-sm text-slate-400 mt-0.5">Gerencie todos os seus gastos</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            icon={<SlidersHorizontal size={16} />}
            onClick={() => setShowBudgets((v) => !v)}
          >
            Orçamentos
          </Button>
          <Button variant="secondary" icon={<Download size={16} />} onClick={handleExportCSV}>
            Exportar
          </Button>
          <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
            Novo Gasto
          </Button>
        </div>
      </div>

      {/* Month selector */}
      <div className="flex items-center justify-center gap-3">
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

      {/* Total */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="text-center">
          <p className="text-xs text-slate-400">Total do mês</p>
          <p className="text-xl font-bold text-expense mt-1">{formatCurrency(totalMonth)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-slate-400">Exibindo</p>
          <p className="text-xl font-bold text-slate-700 dark:text-slate-200 mt-1">
            {formatCurrency(totalFiltered)}
          </p>
          <p className="text-[10px] text-slate-400">{filtered.length} itens</p>
        </Card>
      </div>

      {/* Budget overview */}
      {showBudgets && (
        <Card>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
            Orçamentos por Categoria
          </h3>
          <div className="flex flex-col gap-4">
            {(Object.keys(CATEGORY_LABELS) as ExpenseCategory[]).map((cat) => {
              const spent = spendingByCategory[cat] ?? 0
              const budget = budgets[cat] ?? 0
              const percent = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0
              const isOver = budget > 0 && spent > budget
              return (
                <div key={cat} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[cat] }}
                      />
                      <span className="text-slate-600 dark:text-slate-300">{CATEGORY_LABELS[cat]}</span>
                      {isOver && (
                        <span className="text-[10px] text-expense font-semibold bg-expense/10 rounded px-1">
                          Excedido
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={isOver ? 'text-expense font-semibold' : 'text-slate-400'}>
                        {formatCurrency(spent)}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">/</span>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        value={budget || ''}
                        placeholder="Sem limite"
                        onChange={(e) => {
                          const v = parseFloat(e.target.value)
                          setBudget(cat, isNaN(v) || v <= 0 ? null : v)
                        }}
                        className="w-24 text-right text-xs bg-transparent border-b border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 focus:outline-none focus:border-savings"
                      />
                    </div>
                  </div>
                  {budget > 0 && (
                    <ProgressBar
                      value={percent}
                      variant={isOver ? 'expense' : percent > 80 ? 'warning' : 'income'}
                      size="sm"
                    />
                  )}
                </div>
              )
            })}
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Clique nos campos à direita para definir limites por categoria.
          </p>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <ExpenseFilters filters={filters} onChange={setFilters} />
      </Card>

      {/* List */}
      <Card className="!p-0 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border-light dark:border-border">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Lançamentos
          </h3>
        </div>
        <div className="px-2 py-1">
          <ExpenseList expenses={filtered} />
        </div>
      </Card>

      <ExpenseForm isOpen={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
