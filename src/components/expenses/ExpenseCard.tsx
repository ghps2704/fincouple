import { useState } from 'react'
import { Pencil, Trash2, RefreshCw, Calendar, CreditCard } from 'lucide-react'
import { Expense, CATEGORY_LABELS, CATEGORY_COLORS } from '../../types'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ExpenseForm } from './ExpenseForm'
import { formatCurrency } from '../../lib/formatters'
import { useAppStore } from '../../store/useAppStore'
import toast from 'react-hot-toast'

interface ExpenseCardProps {
  expense: Expense
}

export function ExpenseCard({ expense }: ExpenseCardProps) {
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const deleteExpense = useAppStore((s) => s.deleteExpense)
  const persons = useAppStore((s) => s.persons)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  // Para parcelados: qual parcela estamos exibindo?
  const installmentNumber =
    expense.type === 'installment'
      ? (() => {
          const [sy, sm] = expense.month.split('-').map(Number)
          const [cy, cm] = selectedMonth.split('-').map(Number)
          return (cy - sy) * 12 + (cm - sm) + 1
        })()
      : null

  const ownerLabel =
    expense.owner === 'person1'
      ? persons[0].name
      : expense.owner === 'person2'
      ? persons[1].name
      : 'Compartilhado'

  const categoryColor = CATEGORY_COLORS[expense.category]
  const categoryLabel = CATEGORY_LABELS[expense.category]

  const handleDelete = () => {
    deleteExpense(expense.id)
    toast.success('Gasto removido.')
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
              {expense.description}
            </span>
            {expense.type === 'recurring' && (
              <span title="Recorrente">
                <RefreshCw size={11} className="text-slate-400 shrink-0" />
              </span>
            )}
            {expense.type === 'one-time' && (
              <span title="Única vez">
                <Calendar size={11} className="text-slate-400 shrink-0" />
              </span>
            )}
            {expense.type === 'installment' && installmentNumber && (
              <span
                title={`Parcela ${installmentNumber} de ${expense.installments}`}
                className="flex items-center gap-0.5"
              >
                <CreditCard size={11} className="text-savings shrink-0" />
                <span className="text-[10px] font-semibold text-savings">
                  {installmentNumber}/{expense.installments}x
                </span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Badge variant="neutral" size="sm">{categoryLabel}</Badge>
            <Badge
              variant={expense.owner === 'shared' ? 'savings' : 'neutral'}
              size="sm"
            >
              {ownerLabel}
            </Badge>
          </div>
        </div>

        {/* Amount */}
        <div className="text-right shrink-0">
          <span className="text-sm font-semibold text-expense">
            -{formatCurrency(expense.amount)}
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

      <ExpenseForm
        expense={expense}
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Remover Gasto"
        message={`Tem certeza que deseja remover "${expense.description}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Remover"
      />
    </>
  )
}
