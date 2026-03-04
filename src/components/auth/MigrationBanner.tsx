import { useState } from 'react'
import { CloudUpload, X } from 'lucide-react'
import { db } from '../../services/database'
import { useAppStore } from '../../store/useAppStore'
import { Person, Expense, Income, Goal, ExpenseCategory } from '../../types'
import toast from 'react-hot-toast'

const LEGACY_KEY = 'finapp-state'

interface MigrationBannerProps {
  onDismiss: () => void
}

export function MigrationBanner({ onDismiss }: MigrationBannerProps) {
  const [loading, setLoading] = useState(false)
  const setData = useAppStore((s) => s.setData)

  const handleMigrate = async () => {
    setLoading(true)
    try {
      const raw = localStorage.getItem(LEGACY_KEY)
      if (!raw) { onDismiss(); return }

      const parsed = JSON.parse(raw)
      const state = parsed.state ?? parsed

      const persons: Person[] = state.persons ?? []
      const expenses: Expense[] = state.expenses ?? []
      const incomes: Income[] = state.incomes ?? []
      const goals: Goal[] = state.goals ?? []
      const budgets: Partial<Record<ExpenseCategory, number>> = state.budgets ?? {}

      // Migrar para o Supabase em paralelo
      const results = await Promise.all([
        persons.length > 0 ? db.persons.upsertMany(persons) : null,
        expenses.length > 0 ? db.expenses.insertMany(expenses) : null,
        incomes.length > 0 ? db.incomes.insertMany(incomes) : null,
        goals.length > 0 ? db.goals.insertMany(goals) : null,
        Object.keys(budgets).length > 0 ? db.budgets.upsertMany(budgets) : null,
      ])

      // Verificar erros retornados pelo Supabase (não lançam exceção, retornam {error})
      for (const result of results) {
        if (result && 'error' in result && result.error) {
          throw new Error((result.error as { message: string }).message)
        }
      }

      // Atualiza o store local com os dados migrados
      const defaultPersons: [Person, Person] = [
        { id: 'person1', name: 'Eu', netMonthlySalary: 0 },
        { id: 'person2', name: 'Namorada', netMonthlySalary: 0 },
      ]
      const sortedPersons = defaultPersons.map(
        (def) => persons.find((p) => p.id === def.id) ?? def,
      ) as [Person, Person]

      setData({ persons: sortedPersons, expenses, incomes, goals, budgets })

      // Remove dados legados do localStorage
      localStorage.removeItem(LEGACY_KEY)

      toast.success('Dados migrados com sucesso!')
      onDismiss()
    } catch (e) {
      console.error('Erro na migração:', e)
      toast.error('Erro ao migrar dados. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed top-0 inset-x-0 z-50 bg-savings text-white px-4 py-3 flex items-center justify-between gap-4 shadow-lg">
      <div className="flex items-center gap-3 min-w-0">
        <CloudUpload size={18} className="shrink-0" />
        <p className="text-sm font-medium truncate">
          Dados anteriores encontrados no dispositivo. Deseja migrá-los para a nuvem?
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleMigrate}
          disabled={loading}
          className="bg-white/20 hover:bg-white/30 disabled:opacity-60 text-white text-sm font-semibold px-3 py-1.5 rounded-lg transition-colors"
        >
          {loading ? 'Migrando...' : 'Migrar'}
        </button>
        <button
          onClick={onDismiss}
          disabled={loading}
          className="p-1 rounded-lg hover:bg-white/20 transition-colors disabled:opacity-60"
          title="Ignorar"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  )
}
