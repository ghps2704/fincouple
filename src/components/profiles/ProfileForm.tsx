import { useState, useEffect } from 'react'
import { Person } from '../../types'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useAppStore } from '../../store/useAppStore'
import toast from 'react-hot-toast'

interface ProfileFormProps {
  person: Person
  isOpen: boolean
  onClose: () => void
}

export function ProfileForm({ person, isOpen, onClose }: ProfileFormProps) {
  const updatePerson = useAppStore((s) => s.updatePerson)

  const [name, setName] = useState(person.name)
  const [salary, setSalary] = useState(String(person.netMonthlySalary))
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Sincroniza com os dados da pessoa apenas quando o modal abre
  useEffect(() => {
    if (isOpen) {
      setName(person.name)
      setSalary(person.netMonthlySalary === 0 ? '' : String(person.netMonthlySalary))
      setErrors({})
    }
  }, [isOpen, person.name, person.netMonthlySalary])

  const validate = () => {
    const newErrors: Record<string, string> = {}
    if (!name.trim()) newErrors.name = 'Nome é obrigatório'
    const salaryNum = parseFloat(salary.replace(',', '.'))
    if (isNaN(salaryNum) || salaryNum < 0) newErrors.salary = 'Salário inválido'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    updatePerson(person.id, {
      name: name.trim(),
      netMonthlySalary: parseFloat(salary.replace(',', '.')) || 0,
    })
    toast.success('Perfil atualizado!')
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Editar Perfil — ${person.name}`}
      size="sm"
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          error={errors.name}
          autoFocus
        />
        <Input
          label="Salário Líquido Mensal"
          value={salary}
          onChange={(e) => setSalary(e.target.value)}
          type="number"
          min="0"
          step="0.01"
          prefix="R$"
          placeholder="0,00"
          error={errors.salary}
        />
        <div className="flex gap-2 pt-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <Button fullWidth onClick={handleSubmit}>
            Salvar
          </Button>
        </div>
      </div>
    </Modal>
  )
}
