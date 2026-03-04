import { useState } from 'react'
import {
  Pencil, Trash2, PlusCircle, Target, CheckCircle2, AlertCircle, Clock
} from 'lucide-react'
import { GoalProgress } from '../../types'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { ProgressBar } from '../ui/ProgressBar'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { GoalForm } from './GoalForm'
import { formatCurrency, formatDate, formatPercent } from '../../lib/formatters'
import { useAppStore } from '../../store/useAppStore'
import toast from 'react-hot-toast'

interface GoalCardProps {
  progress: GoalProgress
}

export function GoalCard({ progress }: GoalCardProps) {
  const { goal, monthsRemaining, monthlyContributionNeeded, percentComplete, isOnTrack } = progress

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [contributeOpen, setContributeOpen] = useState(false)
  const [contributeAmount, setContributeAmount] = useState('')

  const deleteGoal = useAppStore((s) => s.deleteGoal)
  const contributeToGoal = useAppStore((s) => s.contributeToGoal)
  const persons = useAppStore((s) => s.persons)

  const ownerLabel =
    goal.assignedTo === 'person1'
      ? persons[0].name
      : goal.assignedTo === 'person2'
      ? persons[1].name
      : 'Casal'

  const isComplete = percentComplete >= 100

  const handleContribute = () => {
    const amount = parseFloat(contributeAmount.replace(',', '.'))
    if (amount > 0) {
      contributeToGoal(goal.id, amount)
      setContributeAmount('')
      setContributeOpen(false)
      toast.success(`Contribuição de ${formatCurrency(amount)} registrada!`)
    }
  }

  const handleDelete = () => {
    deleteGoal(goal.id)
    toast.success('Meta removida.')
  }

  return (
    <>
      <Card className="flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${isComplete ? 'bg-income/15' : 'bg-savings/15'}`}>
              {isComplete
                ? <CheckCircle2 size={18} className="text-income" />
                : <Target size={18} className="text-savings" />
              }
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                {goal.name}
              </h3>
              {goal.description && (
                <p className="text-xs text-slate-400 mt-0.5 leading-tight">{goal.description}</p>
              )}
            </div>
          </div>
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => setEditOpen(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeleteOpen(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-expense hover:bg-expense/10 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        {/* Progress */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Progresso</span>
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {formatPercent(percentComplete)}
            </span>
          </div>
          <ProgressBar
            value={percentComplete}
            variant={isComplete ? 'income' : 'savings'}
            size="md"
          />
          <div className="flex items-center justify-between text-xs">
            <span className="text-income font-medium">{formatCurrency(goal.currentAmount)}</span>
            <span className="text-slate-400">{formatCurrency(goal.targetAmount)}</span>
          </div>
        </div>

        {/* Stats */}
        {!isComplete && (
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-slate-50 dark:bg-base rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Clock size={12} className="text-slate-400" />
                <span className="text-[10px] text-slate-400 uppercase tracking-wide">Meses restantes</span>
              </div>
              <p className="text-lg font-bold text-slate-700 dark:text-slate-200">
                {monthsRemaining}
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-base rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wide">Guardar/mês</span>
              </div>
              <p className="text-lg font-bold text-savings">
                {formatCurrency(monthlyContributionNeeded)}
              </p>
            </div>
          </div>
        )}

        {/* Meta info */}
        <div className="flex items-center justify-between pt-1 border-t border-border-light dark:border-border">
          <div className="flex items-center gap-1.5">
            <Badge variant={isOnTrack ? 'income' : 'warning'} size="sm">
              {isOnTrack ? (
                <><CheckCircle2 size={10} className="mr-1" />No prazo</>
              ) : (
                <><AlertCircle size={10} className="mr-1" />Atenção</>
              )}
            </Badge>
            <Badge variant="neutral" size="sm">{ownerLabel}</Badge>
          </div>
          <span className="text-[10px] text-slate-400">
            Até {formatDate(goal.targetDate)}
          </span>
        </div>

        {/* Contribute button */}
        {!isComplete && (
          <Button
            variant="secondary"
            size="sm"
            icon={<PlusCircle size={14} />}
            onClick={() => setContributeOpen(true)}
            fullWidth
          >
            Registrar contribuição
          </Button>
        )}

        {isComplete && (
          <div className="text-center py-1">
            <span className="text-sm font-semibold text-income">🎉 Meta atingida!</span>
          </div>
        )}
      </Card>

      {/* Edit modal */}
      <GoalForm goal={goal} isOpen={editOpen} onClose={() => setEditOpen(false)} />

      {/* Delete confirm */}
      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Remover Meta"
        message={`Tem certeza que deseja remover a meta "${goal.name}"? Todo o progresso será perdido.`}
        confirmLabel="Remover"
      />

      {/* Contribute modal */}
      <Modal
        isOpen={contributeOpen}
        onClose={() => setContributeOpen(false)}
        title="Registrar Contribuição"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Quanto você está guardando para <strong className="text-slate-700 dark:text-slate-200">{goal.name}</strong>?
          </p>
          <Input
            label="Valor"
            type="number"
            min="0"
            step="0.01"
            prefix="R$"
            value={contributeAmount}
            onChange={(e) => setContributeAmount(e.target.value)}
            placeholder="0,00"
            autoFocus
          />
          <div className="flex gap-2">
            <Button variant="secondary" fullWidth onClick={() => setContributeOpen(false)}>
              Cancelar
            </Button>
            <Button fullWidth onClick={handleContribute}>
              Confirmar
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
