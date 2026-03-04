import { useState, useEffect } from 'react'
import { Income, IncomeCategory, INCOME_CATEGORY_LABELS, TYPE_LABELS } from '../../types'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import { currentMonth } from '../../lib/formatters'
import toast from 'react-hot-toast'

interface IncomeFormProps {
  income?: Income
  isOpen: boolean
  onClose: () => void
}

const categoryOptions = (Object.keys(INCOME_CATEGORY_LABELS) as IncomeCategory[]).map((k) => ({
  value: k,
  label: INCOME_CATEGORY_LABELS[k],
}))

const typeOptions = [
  { value: 'recurring', label: TYPE_LABELS.recurring },
  { value: 'one-time', label: TYPE_LABELS['one-time'] },
]

export function IncomeForm({ income, isOpen, onClose }: IncomeFormProps) {
  const persons = useAppStore((s) => s.persons)
  const addIncome = useAppStore((s) => s.addIncome)
  const updateIncome = useAppStore((s) => s.updateIncome)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  const personOptions = [
    { value: 'person1', label: persons[0].name },
    { value: 'person2', label: persons[1].name },
  ]

  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<IncomeCategory>('freelance')
  const [person, setPerson] = useState<'person1' | 'person2'>('person1')
  const [type, setType] = useState<'recurring' | 'one-time'>('one-time')
  const [month, setMonth] = useState(currentMonth())
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (isOpen) {
      if (income) {
        setDescription(income.description)
        setAmount(String(income.amount))
        setCategory(income.category)
        setPerson(income.person)
        setType(income.type)
        setMonth(income.month)
      } else {
        setDescription('')
        setAmount('')
        setCategory('freelance')
        setPerson('person1')
        setType('one-time')
        setMonth(selectedMonth)
      }
      setErrors({})
    }
  }, [isOpen, income, selectedMonth])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!description.trim()) newErrors.description = 'Descrição é obrigatória'
    const amountNum = parseFloat(amount.replace(',', '.'))
    if (isNaN(amountNum) || amountNum <= 0) newErrors.amount = 'Valor deve ser maior que zero'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    const data = {
      description: description.trim(),
      amount: parseFloat(amount.replace(',', '.')),
      category,
      person,
      type,
      month,
    }
    if (income) {
      updateIncome(income.id, data)
      toast.success('Renda atualizada!')
    } else {
      addIncome(data)
      toast.success('Renda adicionada!')
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={income ? 'Editar Renda' : 'Nova Renda Extra'}
      size="sm"
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Descrição"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex: Projeto freelance, dividendos..."
          error={errors.description}
          autoFocus
        />

        <Input
          label="Valor"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          type="number"
          min="0"
          step="0.01"
          prefix="R$"
          placeholder="0,00"
          error={errors.amount}
        />

        <Select
          label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value as IncomeCategory)}
          options={categoryOptions}
        />

        <Select
          label="Quem recebeu"
          value={person}
          onChange={(e) => setPerson(e.target.value as 'person1' | 'person2')}
          options={personOptions}
        />

        <Select
          label="Tipo"
          value={type}
          onChange={(e) => setType(e.target.value as 'recurring' | 'one-time')}
          options={typeOptions}
        />

        {type === 'one-time' && (
          <Input
            label="Mês"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        )}

        <div className="flex gap-2 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <Button fullWidth onClick={handleSubmit}>
            {income ? 'Salvar' : 'Adicionar'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
