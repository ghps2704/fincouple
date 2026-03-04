import { useState } from 'react'
import { Plus, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { IncomeForm } from '../components/income/IncomeForm'
import { IncomeList } from '../components/income/IncomeList'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { getIncomesForMonth, getExtraIncomeTotal, getPersonTotalIncome } from '../lib/calculations'
import { formatCurrency, formatMonth, addMonths } from '../lib/formatters'

export function IncomePage() {
  const persons = useAppStore((s) => s.persons)
  const incomes = useAppStore((s) => s.incomes)
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  const setSelectedMonth = useAppStore((s) => s.setSelectedMonth)

  const [addOpen, setAddOpen] = useState(false)

  const monthIncomes = getIncomesForMonth(incomes, selectedMonth)
  const totalExtra = getExtraIncomeTotal(incomes, selectedMonth)
  const totalSalaries = persons[0].netMonthlySalary + persons[1].netMonthlySalary
  const totalIncome = totalSalaries + totalExtra

  const person1Total = getPersonTotalIncome(persons, incomes, selectedMonth, 'person1')
  const person2Total = getPersonTotalIncome(persons, incomes, selectedMonth, 'person2')

  const handleExportCSV = () => {
    const headers = ['Descrição', 'Valor', 'Categoria', 'Pessoa', 'Tipo', 'Mês']
    const rows = monthIncomes.map((i) => [
      i.description,
      i.amount.toFixed(2),
      i.category,
      i.person === 'person1' ? persons[0].name : persons[1].name,
      i.type === 'recurring' ? 'Recorrente' : 'Único',
      i.month,
    ])
    const csv = [headers, ...rows].map((r) => r.join(';')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `rendas-${selectedMonth}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Renda</h2>
          <p className="text-sm text-slate-400 mt-0.5">Salários e rendas extras do casal</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" icon={<Download size={16} />} onClick={handleExportCSV}>
            Exportar
          </Button>
          <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
            Nova Renda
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

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="text-center">
          <p className="text-xs text-slate-400">Renda Total</p>
          <p className="text-xl font-bold text-income mt-1">{formatCurrency(totalIncome)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-slate-400">Salários</p>
          <p className="text-xl font-bold text-slate-700 dark:text-slate-200 mt-1">
            {formatCurrency(totalSalaries)}
          </p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-slate-400">{persons[0].name}</p>
          <p className="text-xl font-bold text-savings mt-1">{formatCurrency(person1Total)}</p>
        </Card>
        <Card className="text-center">
          <p className="text-xs text-slate-400">{persons[1].name}</p>
          <p className="text-xl font-bold text-savings mt-1">{formatCurrency(person2Total)}</p>
        </Card>
      </div>

      {/* Salary info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {persons.map((p) => (
          <Card key={p.id} className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-savings/15 flex items-center justify-center shrink-0">
              <span className="text-sm font-bold text-savings">{p.name.charAt(0).toUpperCase()}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{p.name}</p>
              <p className="text-xs text-slate-400">Salário líquido mensal</p>
            </div>
            <p className="text-sm font-bold text-income">{formatCurrency(p.netMonthlySalary)}</p>
          </Card>
        ))}
      </div>

      {/* Extra incomes list */}
      <Card className="!p-0 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border-light dark:border-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Rendas Extras
          </h3>
          {totalExtra > 0 && (
            <span className="text-xs font-semibold text-income">
              +{formatCurrency(totalExtra)}
            </span>
          )}
        </div>
        <div className="px-2 py-1">
          <IncomeList incomes={monthIncomes} />
        </div>
      </Card>

      <IncomeForm isOpen={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
