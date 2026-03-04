import { useAppStore } from '../store/useAppStore'
import { ProfileCard } from '../components/profiles/ProfileCard'
import { formatCurrency } from '../lib/formatters'
import { Users } from 'lucide-react'

export function ProfilesPage() {
  const persons = useAppStore((s) => s.persons)
  const totalIncome = persons[0].netMonthlySalary + persons[1].netMonthlySalary

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Perfis</h2>
        <p className="text-sm text-slate-400 mt-0.5">
          Configure os dados de cada membro do casal.
        </p>
      </div>

      {/* Profile cards */}
      <div className="flex flex-col sm:flex-row gap-4">
        {persons.map((p) => (
          <ProfileCard key={p.id} person={p} />
        ))}
      </div>

      {/* Household summary */}
      <div className="bg-white dark:bg-surface rounded-xl border border-border-light dark:border-border p-5">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-income/15 flex items-center justify-center">
            <Users size={16} className="text-income" />
          </div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Resumo do Casal
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 dark:bg-base rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">Renda Total Mensal</p>
            <p className="text-2xl font-bold text-income">{formatCurrency(totalIncome)}</p>
          </div>
          <div className="bg-slate-50 dark:bg-base rounded-xl p-4">
            <p className="text-xs text-slate-400 mb-1">Renda Anual Estimada</p>
            <p className="text-2xl font-bold text-savings">{formatCurrency(totalIncome * 12)}</p>
          </div>
        </div>

        {persons[0].netMonthlySalary === 0 && persons[1].netMonthlySalary === 0 && (
          <p className="text-sm text-slate-400 text-center mt-4">
            Clique em "Editar Perfil" para adicionar o salário de cada pessoa.
          </p>
        )}
      </div>
    </div>
  )
}
