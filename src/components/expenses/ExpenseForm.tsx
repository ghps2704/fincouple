import { useState, useEffect } from 'react'
import { Expense, ExpenseCategory, ExpenseOwner, ExpenseType, CATEGORY_LABELS, TYPE_LABELS } from '../../types'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { currentMonth } from '../../lib/formatters'
import toast from 'react-hot-toast'

interface ExpenseFormProps {
  expense?: Expense
  isOpen: boolean
  onClose: () => void
}

const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}))

const ownerOptions = [
  { value: 'person1', label: '' },
  { value: 'person2', label: '' },
  { value: 'shared', label: 'Compartilhado' },
]

const typeOptions = Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label }))

const blank = (): Partial<Expense> => ({
  description: '',
  amount: 0,
  category: 'other',
  owner: 'shared',
  type: 'recurring',
  month: currentMonth(),
  installments: undefined,
})

export function ExpenseForm({ expense, isOpen, onClose }: ExpenseFormProps) {
  const addExpense = useAppStore((s) => s.addExpense)
  const updateExpense = useAppStore((s) => s.updateExpense)
  const persons = useAppStore((s) => s.persons)

  const dynamicOwnerOptions = ownerOptions.map((o) => {
    if (o.value === 'person1') return { ...o, label: persons[0].name }
    if (o.value === 'person2') return { ...o, label: persons[1].name }
    return o
  })

  const [form, setForm] = useState<Partial<Expense>>(blank())
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isOpen) {
      setForm(expense ? { ...expense } : blank())
      setErrors({})
    }
  }, [isOpen, expense])

  const set = <K extends keyof Expense>(key: K, value: Expense[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.description?.trim()) e.description = 'Descrição é obrigatória'
    if (!form.amount || form.amount <= 0) e.amount = 'Valor deve ser maior que zero'
    if (form.type === 'installment' && (!form.installments || form.installments < 2)) {
      e.installments = 'Informe pelo menos 2 parcelas'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    const isInstallment = form.type === 'installment'
    const data = {
      description: form.description!,
      amount: form.amount!,
      category: form.category! as ExpenseCategory,
      owner: form.owner! as ExpenseOwner,
      type: form.type! as ExpenseType,
      month: form.month!,
      installments: isInstallment ? (form.installments ?? 2) : undefined,
    }
    if (expense) {
      updateExpense(expense.id, data)
      toast.success('Gasto atualizado!')
    } else {
      addExpense(data)
      toast.success('Gasto adicionado!')
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={expense ? 'Editar Gasto' : 'Novo Gasto'}
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Descrição"
          value={form.description ?? ''}
          onChange={(e) => set('description', e.target.value)}
          placeholder="Ex: Aluguel, Netflix, Supermercado..."
          error={errors.description}
          autoFocus
        />

        <Input
          label="Valor"
          type="number"
          min="0"
          step="0.01"
          prefix="R$"
          value={form.amount === 0 ? '' : String(form.amount)}
          onChange={(e) => set('amount', parseFloat(e.target.value) || 0)}
          placeholder="0,00"
          error={errors.amount}
        />

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Categoria"
            options={categoryOptions}
            value={form.category}
            onChange={(e) => set('category', e.target.value as ExpenseCategory)}
          />
          <Select
            label="Responsável"
            options={dynamicOwnerOptions}
            value={form.owner}
            onChange={(e) => set('owner', e.target.value as ExpenseOwner)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Tipo"
            options={typeOptions}
            value={form.type}
            onChange={(e) => {
              const t = e.target.value as ExpenseType
              setForm((prev) => ({
                ...prev,
                type: t,
                installments: t === 'installment' ? (prev.installments ?? 2) : undefined,
              }))
            }}
          />
          {(form.type === 'one-time' || form.type === 'installment') && (
            <Input
              label={form.type === 'installment' ? 'Mês da 1ª parcela' : 'Mês de Referência'}
              type="month"
              value={form.month}
              onChange={(e) => set('month', e.target.value)}
            />
          )}
        </div>

        {form.type === 'installment' && (
          <Input
            label="Número de parcelas"
            type="number"
            min="2"
            max="360"
            value={form.installments === undefined ? '' : String(form.installments)}
            onChange={(e) => set('installments', parseInt(e.target.value) || 2)}
            placeholder="Ex: 6"
            error={errors.installments}
          />
        )}

        {form.type === 'recurring' && (
          <p className="text-xs text-slate-400 bg-slate-100 dark:bg-base rounded-lg px-3 py-2">
            Gastos recorrentes aparecem em todos os meses automaticamente.
          </p>
        )}

        {form.type === 'installment' && form.installments && form.installments >= 2 && (
          <p className="text-xs text-slate-400 bg-slate-100 dark:bg-base rounded-lg px-3 py-2">
            Este gasto aparecerá por {form.installments} meses a partir do mês selecionado.
          </p>
        )}

        <div className="flex gap-2 pt-1">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <Button fullWidth onClick={handleSubmit}>
            {expense ? 'Salvar' : 'Adicionar'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
