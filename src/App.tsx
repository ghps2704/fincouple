import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Layout } from './components/layout/Layout'
import { DashboardPage } from './pages/DashboardPage'
import { ExpensesPage } from './pages/ExpensesPage'
import { IncomePage } from './pages/IncomePage'
import { GoalsPage } from './pages/GoalsPage'
import { ProfilesPage } from './pages/ProfilesPage'
import { LoginPage } from './components/auth/LoginPage'
import { MigrationBanner } from './components/auth/MigrationBanner'
import { useAuth } from './hooks/useAuth'
import { useInitialData } from './hooks/useInitialData'
import { useRealtimeSync } from './hooks/useRealtimeSync'

function LoadingScreen({ label }: { label?: string }) {
  return (
    <div className="min-h-screen bg-base-light dark:bg-base flex flex-col items-center justify-center gap-3">
      <div className="flex gap-1">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="w-2.5 h-2.5 rounded-full bg-savings animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
      {label && <p className="text-sm text-slate-400">{label}</p>}
    </div>
  )
}

export default function App() {
  const { user, loading: authLoading, signIn, signUp, signOut } = useAuth()
  const { loading: dataLoading, hasMigrationData, setHasMigrationData } = useInitialData(user)
  useRealtimeSync(user)

  if (authLoading) return <LoadingScreen />
  if (!user) return <LoginPage onSignIn={signIn} onSignUp={signUp} />
  if (dataLoading) return <LoadingScreen label="Carregando seus dados..." />

  return (
    <BrowserRouter>
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1e1e2e',
            color: '#e2e8f0',
            border: '1px solid #2e2e42',
            borderRadius: '12px',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#1e1e2e' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#1e1e2e' } },
        }}
      />
      {hasMigrationData && (
        <MigrationBanner onDismiss={() => setHasMigrationData(false)} />
      )}
      <Routes>
        <Route path="/" element={<Layout onSignOut={signOut} />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="income" element={<IncomePage />} />
          <Route path="goals" element={<GoalsPage />} />
          <Route path="profiles" element={<ProfilesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
