import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

interface ThemeToggleProps {
  collapsed?: boolean
}

export function ThemeToggle({ collapsed }: ThemeToggleProps) {
  const { theme, toggle } = useTheme()

  return (
    <button
      onClick={toggle}
      className={`
        flex items-center gap-2 text-sm font-medium
        text-slate-500 dark:text-slate-400
        hover:text-slate-700 dark:hover:text-slate-200
        hover:bg-slate-100 dark:hover:bg-surface-hover
        rounded-lg transition-colors duration-150 p-2
        ${collapsed ? 'justify-center' : 'px-3'}
      `}
      title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      {!collapsed && (
        <span>{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
      )}
    </button>
  )
}
