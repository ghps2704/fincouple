import { useState, useEffect } from 'react'
import { Eye, EyeOff, ExternalLink } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Modal } from './Modal'
import { Input } from './Input'
import { Button } from './Button'
import toast from 'react-hot-toast'

interface ApiKeyModalProps {
  isOpen: boolean
  onClose: () => void
}

export function ApiKeyModal({ isOpen, onClose }: ApiKeyModalProps) {
  const geminiApiKey = useAppStore((s) => s.geminiApiKey)
  const setApiKey = useAppStore((s) => s.setApiKey)

  const [key, setKey] = useState('')
  const [showKey, setShowKey] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setKey(geminiApiKey ?? '')
      setShowKey(false)
    }
  }, [isOpen, geminiApiKey])

  const handleSave = () => {
    const trimmed = key.trim()
    setApiKey(trimmed || null)
    toast.success(trimmed ? 'API Key salva!' : 'API Key removida.')
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="API Key do Google Gemini" size="sm">
      <div className="flex flex-col gap-4">
        <p className="text-sm text-slate-400">
          Para gerar insights com IA, você precisa de uma API Key do Google AI Studio.{' '}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="text-savings hover:underline inline-flex items-center gap-0.5"
          >
            Obter API Key grátis <ExternalLink size={11} />
          </a>
        </p>

        <div className="relative">
          <Input
            label="API Key"
            type={showKey ? 'text' : 'password'}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="AIza..."
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            className="absolute right-3 top-[34px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
          >
            {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-lg p-3">
          <p className="text-xs text-amber-700 dark:text-amber-400">
            ⚠️ Seus dados financeiros serão enviados à API do Google para gerar a análise. A API Key
            é armazenada apenas localmente no seu dispositivo.
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" fullWidth onClick={onClose}>
            Cancelar
          </Button>
          <Button fullWidth onClick={handleSave}>
            Salvar
          </Button>
        </div>
      </div>
    </Modal>
  )
}
