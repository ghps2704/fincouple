import { useState } from 'react'
import { Pencil, Trash2, RefreshCw, Calendar } from 'lucide-react'
import { Income, INCOME_CATEGORY_LABELS, INCOME_CATEGORY_COLORS } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { IncomeForm } from './IncomeForm'
import { formatCurrency } from '../../lib/formatters'
import { useAppStore } from '../../store/useAppStore'
import toast from 'react-hot-toast'

interface IncomeCardProps {
  income: Income
}

export function IncomeCard({ income }: IncomeCardProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const deleteIncome = useAppStore((s) => s.deleteIncome)
  const persons = useAppStore((s) => s.persons)

  const personLabel = income.person === 'person1' ? persons[0].name : persons[1].name
  const categoryColor = INCOME_CATEGORY_COLORS[income.category]
  const categoryLabel = INCOME_CATEGORY_LABELS[income.category]

  const handleDelete = () => {
    deleteIncome(income.id)
    toast.success('Renda removida.')
  }

  return (
    <>
      <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-surface-hover transition-colors group">
        {/* Category dot */}
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${categoryColor}20` }}
        >
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: categoryColor }}
          />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
              {income.description}
            </span>
            {income.type === 'recurring' && (
              <span title="Recorrente">
                <RefreshCw size={11} className="text-slate-400 shrink-0" />
              </span>
            )}
            {income.type === 'one-time' && (
              <span title="Único">
                <Calendar size={11} className="text-slate-400 shrink-0" />
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Badge variant="neutral" size="sm">{categoryLabel}</Badge>
            <Badge variant="income" size="sm">{personLabel}</Badge>
          </div>
        </div>

        {/* Amount */}
        <div className="text-right shrink-0">
          <span className="text-sm font-semibold text-income">
            +{formatCurrency(income.amount)}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <Button
            variant="ghost"
            size="sm"
            icon={<Pencil size={14} />}
            onClick={() => setEditOpen(true)}
            className="!px-2 !py-1.5"
          >
            {''}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={() => setDeleteOpen(true)}
            className="!px-2 !py-1.5 !text-expense hover:!bg-expense/10"
          >
            {''}
          </Button>
        </div>
      </div>

      <IncomeForm income={income} isOpen={editOpen} onClose={() => setEditOpen(false)} />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Remover Renda"
        message={`Tem certeza que deseja remover "${income.description}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Remover"
      />
    </>
  )
}
