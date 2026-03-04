import { Menu, Wallet } from 'lucide-react'
import { ThemeToggle } from '../ui/ThemeToggle'

interface TopBarProps {
  onMenuClick: () => void
}

export function TopBar({ onMenuClick }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-surface border-b border-border-light dark:border-border md:hidden">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-savings flex items-center justify-center">
          <Wallet size={18} className="text-white" />
        </div>
        <span className="text-sm font-bold text-slate-800 dark:text-slate-100">FinCouple</span>
      </div>

      <div className="flex items-center gap-1">
        <ThemeToggle collapsed />
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
        >
          <Menu size={20} />
        </button>
      </div>
    </header>
  )
}
