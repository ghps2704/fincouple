import { useState, useEffect } from 'react'
import { Goal, ExpenseOwner } from '../../types'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import toast from 'react-hot-toast'

interface GoalFormProps {
  goal?: Goal
  isOpen: boolean
  onClose: () => void
}

const blank = (): Partial<Goal> => ({
  name: '',
  description: '',
  targetAmount: 0,
  currentAmount: 0,
  targetDate: '',
  assignedTo: 'shared',
})

export function GoalForm({ goal, isOpen, onClose }: GoalFormProps) {
  const addGoal = useAppStore((s) => s.addGoal)
  const updateGoal = useAppStore((s) => s.updateGoal)
  const persons = useAppStore((s) => s.persons)

  const ownerOptions = [
    { value: 'person1', label: persons[0].name },
    { value: 'person2', label: persons[1].name },
    { value: 'shared', label: 'Casal (ambos)' },
  ]

  const [form, setForm] = useState<Partial<Goal>>(blank())
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isOpen) {
      setForm(goal ? { ...goal } : blank())
      setErrors({})
    }
  }, [isOpen, goal])

  const set = <K extends keyof Goal>(key: K, value: Goal[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name?.trim()) e.name = 'Nome é obrigatório'
    if (!form.targetAmount || form.targetAmount <= 0) e.targetAmount = 'Valor alvo deve ser maior que zero'
    if (!form.targetDate) e.targetDate = 'Data alvo é obrigatória'
    else {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      if (new Date(form.targetDate) <= today) e.targetDate = 'Data deve ser no futuro'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    if (goal) {
      updateGoal(goal.id, {
        name: form.name!,
        description: form.description,
        targetAmount: form.targetAmount!,
        currentAmount: form.currentAmount!,
        targetDate: form.targetDate!,
        assignedTo: form.assignedTo!,
      })
      toast.success('Meta atualizada!')
    } else {
      addGoal({
        name: form.name!,
        description: form.description,
        targetAmount: form.targetAmount!,
        currentAmount: 0,
        targetDate: form.targetDate!,
        assignedTo: form.assignedTo! as ExpenseOwner,
      })
      toast.success('Meta criada!')
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={goal ? 'Editar Meta' : 'Nova Meta'}
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Nome da Meta"
          value={form.name ?? ''}
          onChange={(e) => set('name', e.target.value)}
          placeholder="Ex: Viagem Europa, Notebook, Casa própria..."
          error={errors.name}
          autoFocus
        />

        <Input
          label="Descrição (opcional)"
          value={form.description ?? ''}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Detalhes sobre a meta..."
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Valor Alvo"
            type="number"
            min="0"
            step="0.01"
            prefix="R$"
            value={form.targetAmount === 0 ? '' : String(form.targetAmount)}
            onChange={(e) => set('targetAmount', parseFloat(e.target.value) || 0)}
            placeholder="0,00"
            error={errors.targetAmount}
          />

          <Input
            label="Já guardei"
            type="number"
            min="0"
            step="0.01"
            prefix="R$"
            value={form.currentAmount === 0 ? '' : String(form.currentAmount)}
            onChange={(e) => set('currentAmount', parseFloat(e.target.value) || 0)}
            placeholder="0,00"
            hint="Valor já economizado"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Data Alvo"
            type="date"
            value={form.targetDate ?? ''}
            onChange={(e) => set('targetDate', e.target.value)}
            error={errors.targetDate}
          />
          <Select
            label="Responsável"
            options={ownerOptions}
            value={form.assignedTo}
            onChange={(e) => set('assignedTo', e.target.value as ExpenseOwner)}
          />
        </div>

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <Button fullWidth onClick={handleSubmit}>
            {goal ? 'Salvar' : 'Criar Meta'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
