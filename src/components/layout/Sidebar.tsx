import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Receipt,
  TrendingUp,
  Target,
  Users,
  Wallet,
  LogOut,
} from 'lucide-react'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useAppStore } from '../../store/useAppStore'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/expenses', label: 'Gastos', icon: Receipt },
  { to: '/income', label: 'Renda', icon: TrendingUp },
  { to: '/goals', label: 'Metas', icon: Target },
  { to: '/profiles', label: 'Perfis', icon: Users },
]

interface SidebarProps {
  collapsed?: boolean
  onSignOut?: () => void
}

export function Sidebar({ collapsed, onSignOut }: SidebarProps) {
  const persons = useAppStore((s) => s.persons)

  return (
    <aside
      className={`
        flex flex-col h-full bg-white dark:bg-surface border-r border-border-light dark:border-border
        transition-all duration-300
        ${collapsed ? 'w-16' : 'w-60'}
      `}
    >
      {/* Logo */}
      <div className={`flex items-center gap-2.5 p-5 border-b border-border-light dark:border-border ${collapsed ? 'justify-center px-3' : ''}`}>
        <div className="w-8 h-8 rounded-lg bg-savings flex items-center justify-center shrink-0">
          <Wallet size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight">FinCouple</p>
            <p className="text-[10px] text-slate-400 leading-tight">Gestão Financeira</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `
              flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium
              transition-all duration-150 group
              ${collapsed ? 'justify-center px-2' : ''}
              ${isActive
                ? 'bg-savings/10 text-savings dark:bg-savings/15 dark:text-savings'
                : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-surface-hover hover:text-slate-700 dark:hover:text-slate-200'
              }
            `}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && label}
          </NavLink>
        ))}
      </nav>

      {/* Persons mini */}
      {!collapsed && (
        <div className="p-3 border-t border-border-light dark:border-border">
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider px-2 mb-2">
            Membros
          </p>
          {persons.map((p) => (
            <div key={p.id} className="flex items-center gap-2 px-2 py-1.5 rounded-lg">
              <div className="w-6 h-6 rounded-full bg-savings/20 flex items-center justify-center">
                <span className="text-[10px] font-bold text-savings">
                  {p.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 truncate">{p.name}</span>
            </div>
          ))}
        </div>
      )}

      {/* Theme toggle + logout */}
      <div className={`p-3 border-t border-border-light dark:border-border flex ${collapsed ? 'flex-col items-center gap-2' : 'items-center justify-between'}`}>
        <ThemeToggle collapsed={collapsed} />
        {onSignOut && (
          <button
            onClick={onSignOut}
            title="Sair"
            className="p-2 rounded-lg text-slate-400 hover:text-expense hover:bg-expense/10 transition-colors"
          >
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  )
}
