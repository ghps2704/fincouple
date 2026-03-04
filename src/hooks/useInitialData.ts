import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { db } from '../services/database'
import { useAppStore } from '../store/useAppStore'
import { Person } from '../types'

const LEGACY_KEY = 'finapp-state'

export function useInitialData(user: User | null) {
  const [loading, setLoading] = useState(true)
  const [hasMigrationData, setHasMigrationData] = useState(false)
  const setData = useAppStore((s) => s.setData)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    async function load() {
      setLoading(true)
      try {
        const [persons, expenses, incomes, goals, budgets] = await Promise.all([
          db.persons.fetch(),
          db.expenses.fetch(),
          db.incomes.fetch(),
          db.goals.fetch(),
          db.budgets.fetch(),
        ])

        const defaultPersons: [Person, Person] = [
          { id: 'person1', name: 'Eu', netMonthlySalary: 0 },
          { id: 'person2', name: 'Namorada', netMonthlySalary: 0 },
        ]

        const sortedPersons = defaultPersons.map(
          (def) => persons.find((p) => p.id === def.id) ?? def,
        ) as [Person, Person]

        setData({ persons: sortedPersons, expenses, incomes, goals, budgets })

        // Verifica se há dados legados no localStorage para migrar
        const legacy = localStorage.getItem(LEGACY_KEY)
        if (legacy && expenses.length === 0) {
          try {
            const parsed = JSON.parse(legacy)
            const hasData =
              parsed.state?.expenses?.length > 0 ||
              parsed.state?.goals?.length > 0 ||
              parsed.state?.incomes?.length > 0
            if (hasData) setHasMigrationData(true)
          } catch {
            // JSON inválido, ignorar
          }
        }
      } catch (e) {
        console.error('Erro ao carregar dados do Supabase:', e)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [user?.id])

  return { loading, hasMigrationData, setHasMigrationData }
}
