import { ExpenseCategory, ExpenseOwner, CATEGORY_LABELS } from '../../types'
import { useAppStore } from '../../store/useAppStore'

interface FiltersState {
  owner: ExpenseOwner | 'all'
  category: ExpenseCategory | 'all'
  type: 'all' | 'recurring' | 'one-time'
}

interface ExpenseFiltersProps {
  filters: FiltersState
  onChange: (f: FiltersState) => void
}

export function ExpenseFilters({ filters, onChange }: ExpenseFiltersProps) {
  const persons = useAppStore((s) => s.persons)

  const ownerOptions: { value: FiltersState['owner']; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'person1', label: persons[0].name },
    { value: 'person2', label: persons[1].name },
    { value: 'shared', label: 'Compartilhado' },
  ]

  const categoryOptions: { value: FiltersState['category']; label: string }[] = [
    { value: 'all', label: 'Todas' },
    ...Object.entries(CATEGORY_LABELS).map(([v, l]) => ({ value: v as ExpenseCategory, label: l })),
  ]

  const typeOptions: { value: FiltersState['type']; label: string }[] = [
    { value: 'all', label: 'Todos os tipos' },
    { value: 'recurring', label: 'Recorrentes' },
    { value: 'one-time', label: 'Únicos' },
  ]

  const chip = (
    label: string,
    active: boolean,
    onClick: () => void,
  ) => (
    <button
      key={label}
      onClick={onClick}
      className={`
        px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-150
        ${active
          ? 'bg-savings text-white shadow-sm'
          : 'bg-slate-100 dark:bg-base text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-surface-hover'
        }
      `}
    >
      {label}
    </button>
  )

  return (
    <div className="flex flex-col gap-3">
      {/* Owner filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-400 font-medium w-16 shrink-0">Pessoa</span>
        <div className="flex gap-1.5 flex-wrap">
          {ownerOptions.map((o) =>
            chip(o.label, filters.owner === o.value, () =>
              onChange({ ...filters, owner: o.value }),
            ),
          )}
        </div>
      </div>

      {/* Category filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-400 font-medium w-16 shrink-0">Categoria</span>
        <div className="flex gap-1.5 flex-wrap">
          {categoryOptions.map((o) =>
            chip(o.label, filters.category === o.value, () =>
              onChange({ ...filters, category: o.value }),
            ),
          )}
        </div>
      </div>

      {/* Type filter */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-400 font-medium w-16 shrink-0">Tipo</span>
        <div className="flex gap-1.5 flex-wrap">
          {typeOptions.map((o) =>
            chip(o.label, filters.type === o.value, () =>
              onChange({ ...filters, type: o.value }),
            ),
          )}
        </div>
      </div>
    </div>
  )
}
