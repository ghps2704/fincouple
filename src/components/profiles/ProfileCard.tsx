import { useState } from 'react'
import { Pencil, TrendingUp } from 'lucide-react'
import { Person } from '../../types'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { ProfileForm } from './ProfileForm'
import { formatCurrency, formatPercent } from '../../lib/formatters'
import { useAppStore } from '../../store/useAppStore'

interface ProfileCardProps {
  person: Person
}

const AVATAR_COLORS = {
  person1: 'from-savings to-blue-500',
  person2: 'from-pink-500 to-rose-400',
}

export function ProfileCard({ person }: ProfileCardProps) {
  const [editOpen, setEditOpen] = useState(false)
  const persons = useAppStore((s) => s.persons)
  const totalSalary = persons[0].netMonthlySalary + persons[1].netMonthlySalary
  const share = totalSalary > 0 ? (person.netMonthlySalary / totalSalary) * 100 : 0

  return (
    <>
      <Card className="flex-1">
        <div className="flex flex-col items-center gap-4">
          {/* Avatar */}
          <div
            className={`w-20 h-20 rounded-full bg-gradient-to-br ${AVATAR_COLORS[person.id]} flex items-center justify-center shadow-lg`}
          >
            <span className="text-3xl font-bold text-white">
              {person.name.charAt(0).toUpperCase()}
            </span>
          </div>

          {/* Name & salary */}
          <div className="text-center">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {person.name}
            </h3>
            <p className="text-2xl font-bold text-income mt-1">
              {formatCurrency(person.netMonthlySalary)}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">salário líquido/mês</p>
          </div>

          {/* Share */}
          <div className="w-full bg-slate-100 dark:bg-base rounded-xl p-3 text-center">
            <div className="flex items-center justify-center gap-1.5 text-sm">
              <TrendingUp size={14} className="text-savings" />
              <span className="text-slate-500 dark:text-slate-400">Participação na renda:</span>
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {formatPercent(share)}
              </span>
            </div>
          </div>

          {/* Edit */}
          <Button
            variant="secondary"
            size="sm"
            icon={<Pencil size={14} />}
            onClick={() => setEditOpen(true)}
            fullWidth
          >
            Editar Perfil
          </Button>
        </div>
      </Card>

      <ProfileForm
        person={person}
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
      />
    </>
  )
}
