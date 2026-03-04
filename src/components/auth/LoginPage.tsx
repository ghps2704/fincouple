import { useState } from 'react'
import { Heart, LogIn, UserPlus, Eye, EyeOff } from 'lucide-react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'

interface LoginPageProps {
  onSignIn: (email: string, password: string) => Promise<string | null>
  onSignUp: (email: string, password: string) => Promise<string | null>
}

export function LoginPage({ onSignIn, onSignUp }: LoginPageProps) {
  const [tab, setTab] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const switchTab = (t: 'login' | 'signup') => {
    setTab(t)
    setError(null)
    setSuccess(null)
    setPassword('')
    setConfirmPassword('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)

    if (tab === 'signup' && password !== confirmPassword) {
      setError('As senhas não coincidem.')
      return
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.')
      return
    }

    setLoading(true)
    const err = tab === 'login' ? await onSignIn(email, password) : await onSignUp(email, password)
    setLoading(false)

    if (err) {
      if (err.includes('Invalid login credentials')) setError('Email ou senha incorretos.')
      else if (err.includes('User already registered')) setError('Este email já possui uma conta.')
      else if (err.includes('Email not confirmed')) setError('Confirme seu email antes de entrar. Verifique sua caixa de entrada.')
      else setError(err)
      return
    }

    if (tab === 'signup') {
      setSuccess('Conta criada! Verifique seu email para confirmar o cadastro.')
    }
  }

  return (
    <div className="min-h-screen bg-base-light dark:bg-base flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-savings/15 flex items-center justify-center">
            <Heart size={28} className="text-savings" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">FinCouple</h1>
            <p className="text-sm text-slate-400 mt-0.5">Gestão financeira para casais</p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-surface rounded-2xl border border-border-light dark:border-border p-6 shadow-xl shadow-black/5">
          {/* Tabs */}
          <div className="flex bg-slate-100 dark:bg-white/5 rounded-xl p-1 mb-6">
            <button
              onClick={() => switchTab('login')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                tab === 'login'
                  ? 'bg-white dark:bg-surface shadow-sm text-slate-700 dark:text-slate-200'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <LogIn size={14} />
              Entrar
            </button>
            <button
              onClick={() => switchTab('signup')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                tab === 'signup'
                  ? 'bg-white dark:bg-surface shadow-sm text-slate-700 dark:text-slate-200'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              <UserPlus size={14} />
              Criar conta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voces@email.com"
              required
            />

            <div className="relative">
              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {tab === 'signup' && (
              <Input
                label="Confirmar senha"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a senha"
                required
              />
            )}

            {error && (
              <p className="text-sm text-expense bg-expense/10 rounded-lg px-3 py-2">{error}</p>
            )}
            {success && (
              <p className="text-sm text-income bg-income/10 rounded-lg px-3 py-2">{success}</p>
            )}

            <Button fullWidth disabled={loading} type="submit">
              {loading ? 'Aguarde...' : tab === 'login' ? 'Entrar' : 'Criar conta'}
            </Button>
          </form>

          {tab === 'login' && (
            <p className="text-xs text-slate-400 text-center mt-4">
              Compartilhe o email e senha com sua namorada para o acesso compartilhado.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
