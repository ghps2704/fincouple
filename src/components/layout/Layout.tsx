import { useState, useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { useTheme } from '../../hooks/useTheme'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/expenses': 'Gastos',
  '/goals': 'Metas',
  '/profiles': 'Perfis',
}

interface LayoutProps {
  onSignOut?: () => void
}

export function Layout({ onSignOut }: LayoutProps) {
  useTheme() // garante que o tema é aplicado no <html>

  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const location = useLocation()

  // Fecha menu mobile ao trocar de rota
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const title = PAGE_TITLES[location.pathname] ?? 'FinCouple'

  return (
    <div className="flex h-screen overflow-hidden bg-base-light dark:bg-base">
      {/* Sidebar desktop */}
      <div className="hidden md:flex shrink-0">
        <Sidebar collapsed={sidebarCollapsed} onSignOut={onSignOut} />
      </div>

      {/* Sidebar mobile overlay */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed left-0 top-0 bottom-0 z-50 md:hidden">
            <Sidebar onSignOut={onSignOut} />
          </div>
        </>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar onMenuClick={() => setMobileOpen(true)} />

        {/* Desktop top bar */}
        <div className="hidden md:flex items-center justify-between px-6 py-4 border-b border-border-light dark:border-border bg-white dark:bg-surface">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarCollapsed((v) => !v)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <h1 className="text-base font-semibold text-slate-800 dark:text-slate-100">{title}</h1>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
