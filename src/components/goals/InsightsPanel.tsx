import { useState } from 'react'
import { Sparkles, Key, RefreshCw, AlertCircle, PieChart } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Button } from '../ui/Button'
import { ApiKeyModal } from '../ui/ApiKeyModal'
import {
  getTotalIncome,
  getBalance,
  getExpensesByCategory,
  getMonthSummaries,
  getExtraIncomeTotal,
  computeGoalProgress,
} from '../../lib/calculations'
import { formatCurrency, formatMonth } from '../../lib/formatters'
import { Person, Expense, Income, Goal } from '../../types'

// ── Prompt Builders ────────────────────────────────────────────────────────────

function buildInsightsPrompt(
  persons: [Person, Person],
  expenses: Expense[],
  incomes: Income[],
  goals: Goal[],
  month: string,
): string {
  const totalIncome = getTotalIncome(persons, incomes, month)
  const balance = getBalance(persons, incomes, expenses, month)
  const byCategory = getExpensesByCategory(expenses, month)
  const summaries = getMonthSummaries(persons, incomes, expenses, 3)

  const personLines = persons
    .map((p) => {
      const extra = getExtraIncomeTotal(incomes, month, p.id)
      const total = p.netMonthlySalary + extra
      const extraStr = extra > 0 ? ` + ${formatCurrency(extra)} (renda extra)` : ''
      return `- ${p.name}: ${formatCurrency(p.netMonthlySalary)} (salário)${extraStr} = ${formatCurrency(total)} total`
    })
    .join('\n')

  const categoryLines =
    byCategory.length > 0
      ? byCategory
          .map(
            (c) =>
              `- ${c.label}: ${formatCurrency(c.total)} (${c.percentage.toFixed(1)}% da renda total)`,
          )
          .join('\n')
      : '- Nenhum gasto registrado neste mês'

  const goalLines =
    goals.length > 0
      ? goals
          .map((g) => {
            const p = computeGoalProgress(g, persons, incomes, month)
            const status = p.percentComplete >= 100 ? 'CONCLUÍDA' : `${p.percentComplete.toFixed(0)}% concluída`
            const monthly =
              p.percentComplete < 100
                ? `, precisa de ${formatCurrency(p.monthlyContributionNeeded)}/mês, previsão: ${p.monthsRemaining} meses`
                : ''
            return `- "${g.name}": ${formatCurrency(g.currentAmount)} de ${formatCurrency(g.targetAmount)} (${status}${monthly})`
          })
          .join('\n')
      : '- Nenhuma meta cadastrada'

  const historyLines = summaries
    .map(
      (s) =>
        `- ${formatMonth(s.month)}: Renda ${formatCurrency(s.totalIncome)}, Gastos ${formatCurrency(s.totalExpenses)}, Saldo ${formatCurrency(s.savings)}`,
    )
    .join('\n')

  return `RENDA MENSAL (${formatMonth(month)}):
${personLines}
Total do casal: ${formatCurrency(totalIncome)}

GASTOS POR CATEGORIA (${formatMonth(month)}):
${categoryLines}
Total de gastos: ${formatCurrency(byCategory.reduce((s, c) => s + c.total, 0))}

SALDO DO MÊS: ${formatCurrency(balance)} ${balance >= 0 ? '(positivo ✓)' : '(DÉFICIT ⚠️)'}

METAS FINANCEIRAS:
${goalLines}

HISTÓRICO RECENTE:
${historyLines}

---

Analise esses dados e responda com:

**🔍 Diagnóstico**
Identifique os 2-3 padrões de gastos mais relevantes (com valores e percentuais específicos).

**✂️ Oportunidades de corte**
Para cada meta ativa, sugira onde e quanto cortar por mês (seja específico em reais). Priorize as categorias com maior impacto.

**📅 Projeção com ajustes**
Se as sugestões forem seguidas, quando cada meta seria atingida? Compare com a projeção atual.

**💡 Dica do mês**
Uma ação prática e motivacional que o casal pode tomar ainda este mês.`
}

function buildPlanningPrompt(
  persons: [Person, Person],
  expenses: Expense[],
  incomes: Income[],
  goals: Goal[],
  month: string,
): string {
  const totalIncome = getTotalIncome(persons, incomes, month)
  const byCategory = getExpensesByCategory(expenses, month)

  const personLines = persons
    .map((p) => {
      const extra = getExtraIncomeTotal(incomes, month, p.id)
      const total = p.netMonthlySalary + extra
      const extraStr = extra > 0 ? ` + ${formatCurrency(extra)} extras` : ''
      return `- ${p.name}: ${formatCurrency(total)}/mês${extraStr}`
    })
    .join('\n')

  const goalLines =
    goals.length > 0
      ? goals
          .map((g) => {
            const p = computeGoalProgress(g, persons, incomes, month)
            const status = p.percentComplete >= 100 ? 'CONCLUÍDA' : `${p.percentComplete.toFixed(0)}% concluída`
            return `- "${g.name}": falta ${formatCurrency(g.targetAmount - g.currentAmount)}, prazo: ${g.targetDate} (${status})`
          })
          .join('\n')
      : '- Nenhuma meta cadastrada'

  const currentSpending =
    byCategory.length > 0
      ? byCategory
          .map((c) => `- ${c.label}: ${formatCurrency(c.total)} (${c.percentage.toFixed(1)}%)`)
          .join('\n')
      : '- Nenhum gasto registrado'

  return `RENDA MENSAL TOTAL DO CASAL: ${formatCurrency(totalIncome)}/mês
${personLines}

METAS FINANCEIRAS ATIVAS:
${goalLines}

GASTOS ATUAIS EM ${formatMonth(month)}:
${currentSpending}

---

Com base nesses dados, crie um plano de distribuição ideal da renda de ${formatCurrency(totalIncome)}/mês. Use valores em R$ e percentuais reais calculados sobre a renda do casal.

**🎯 Metas Financeiras** (contribuição mensal necessária)
Para cada meta ativa, calcule o valor mensal para atingi-la na data-alvo e o % da renda que isso representa. Se não há metas, sugira um percentual genérico de investimento.

**🏠 Gastos Essenciais** (moradia, alimentação, transporte, saúde)
Para cada categoria essencial, indique o % ideal recomendado, o valor em R$ correspondente e compare com o atual se disponível. Aponte se alguma está acima do saudável.

**🛡️ Reserva de Emergência**
A meta ideal é 6x a renda mensal = ${formatCurrency(totalIncome * 6)}. Calcule quanto guardar por mês para constituí-la em 12 meses e qual % da renda isso representa.

**🎉 Lazer e Extras** (lazer, assinaturas, vestuário, outros)
Com base no que restará após metas, essenciais e reserva, quanto sobra para extras e como distribuir de forma saudável.

**📊 Distribuição Resumida**
Liste todas as categorias/blocos com % e R$/mês, garantindo que somem 100% de ${formatCurrency(totalIncome)}. Formato: "Bloco: X% = R$ Y/mês".`
}

// ── System Instruction ─────────────────────────────────────────────────────────

const SYSTEM_INSTRUCTION = `Você é um consultor financeiro especialista integrado ao FinCouple, um aplicativo de gestão financeira para casais brasileiros. Seu papel é analisar os dados financeiros reais do casal — salários, gastos mensais por categoria, rendas extras, metas e histórico — e fornecer orientações personalizadas, diretas e acionáveis.

Contexto do app:
- O casal registra receitas fixas (salário líquido mensal) e rendas extras (freelance, investimentos, bônus, aluguel)
- Gastos são categorizados em: moradia, alimentação, transporte, saúde, educação, lazer, assinaturas, vestuário e outros
- Gastos podem ser recorrentes (mensais), únicos ou parcelados (cartão de crédito)
- Metas financeiras têm valor-alvo, data-alvo e acompanham o progresso atual
- O saldo mensal = renda total − total de gastos

Diretrizes de resposta:
- Use sempre valores em reais (R$) e percentuais específicos dos dados fornecidos
- Seja direto e evite frases genéricas como "considere economizar"
- Priorize sugestões com maior impacto numérico nas metas
- Ao sugerir cortes, cite a categoria exata e o valor atual vs. sugerido
- Tom: profissional mas acessível, motivador sem ser superficial
- Idioma: português brasileiro`

// ── Text Renderer (suporte básico a **negrito**) ───────────────────────────────

function renderText(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="text-slate-800 dark:text-slate-100">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    ),
  )
}

// ── Component ─────────────────────────────────────────────────────────────────

type Status = 'idle' | 'loading' | 'done' | 'error'
type AnalysisType = 'insights' | 'planning'

export function InsightsPanel() {
  const [status, setStatus] = useState<Status>('idle')
  const [text, setText] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [keyModalOpen, setKeyModalOpen] = useState(false)
  const [analysisType, setAnalysisType] = useState<AnalysisType>('insights')

  const geminiApiKey = useAppStore((s) => s.geminiApiKey)
  const persons = useAppStore((s) => s.persons)
  const expenses = useAppStore((s) => s.expenses)
  const incomes = useAppStore((s) => s.incomes)
  const goals = useAppStore((s) => s.goals)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  const handleAnalyze = async (type: AnalysisType) => {
    if (!geminiApiKey) return
    setAnalysisType(type)
    setStatus('loading')
    setText('')
    setErrorMsg('')

    try {
      const prompt =
        type === 'planning'
          ? buildPlanningPrompt(persons, expenses, incomes, goals, selectedMonth)
          : buildInsightsPrompt(persons, expenses, incomes, goals, selectedMonth)

      // Gemini streaming via SSE (?alt=sse)
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent?alt=sse&key=${geminiApiKey}`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { maxOutputTokens: 1800 },
        }),
      })

      if (!res.ok) {
        const errData = await res.json()
        throw new Error(errData.error?.message ?? `Erro ${res.status}`)
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        for (const line of chunk.split('\n')) {
          if (!line.startsWith('data: ')) continue
          const dataStr = line.slice(6).trim()
          if (!dataStr) continue
          try {
            const event = JSON.parse(dataStr)
            const textChunk = event.candidates?.[0]?.content?.parts?.[0]?.text
            if (textChunk) {
              accumulated += textChunk
              setText(accumulated)
            }
          } catch {
            // ignorar linhas inválidas do stream
          }
        }
      }

      setStatus('done')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro desconhecido')
      setStatus('error')
    }
  }

  const loadingLabel =
    analysisType === 'planning'
      ? 'Criando seu plano de distribuição...'
      : 'Analisando seus dados financeiros...'

  return (
    <div className="bg-white dark:bg-surface rounded-xl border border-border-light dark:border-border p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-savings/15 flex items-center justify-center">
            <Sparkles size={16} className="text-savings" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Insights com IA
            </h3>
            <p className="text-[10px] text-slate-400">Análise personalizada dos seus gastos</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<Key size={14} />}
          onClick={() => setKeyModalOpen(true)}
        >
          {geminiApiKey ? 'Trocar Key' : 'API Key'}
        </Button>
      </div>

      {/* Body */}
      {!geminiApiKey ? (
        // Sem API key configurada
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-savings/10 flex items-center justify-center">
            <Key size={22} className="text-savings/60" />
          </div>
          <p className="text-sm text-slate-400 max-w-xs">
            Configure sua API Key do Google Gemini para receber análises personalizadas sobre onde
            cortar gastos e como atingir suas metas mais rápido.
          </p>
          <Button icon={<Key size={14} />} onClick={() => setKeyModalOpen(true)}>
            Configurar API Key
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Estado inicial */}
          {status === 'idle' && (
            <div className="flex flex-col items-center gap-4 py-6 text-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                {/* Card: Analisar Gastos */}
                <button
                  onClick={() => handleAnalyze('insights')}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border-light dark:border-border bg-slate-50 dark:bg-white/5 hover:border-savings/50 hover:bg-savings/5 transition-colors text-left"
                >
                  <div className="w-9 h-9 rounded-lg bg-savings/15 flex items-center justify-center">
                    <Sparkles size={16} className="text-savings" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Analisar Gastos
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Diagnóstico do mês e onde cortar para atingir suas metas
                    </p>
                  </div>
                </button>

                {/* Card: Planejar Distribuição */}
                <button
                  onClick={() => handleAnalyze('planning')}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border-light dark:border-border bg-slate-50 dark:bg-white/5 hover:border-savings/50 hover:bg-savings/5 transition-colors text-left"
                >
                  <div className="w-9 h-9 rounded-lg bg-savings/15 flex items-center justify-center">
                    <PieChart size={16} className="text-savings" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Planejar Distribuição
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Percentual ideal de cada categoria para o orçamento do casal
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Loading dots (antes do texto aparecer) */}
          {status === 'loading' && !text && (
            <div className="flex items-center gap-3 py-4">
              <div className="flex gap-1">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="w-2 h-2 rounded-full bg-savings animate-bounce"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
              <span className="text-sm text-slate-400">{loadingLabel}</span>
            </div>
          )}

          {/* Texto em streaming ou completo */}
          {text && (
            <div className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {renderText(text)}
              {status === 'loading' && (
                <span className="inline-block w-0.5 h-4 bg-savings ml-0.5 animate-pulse align-middle" />
              )}
            </div>
          )}

          {/* Erro */}
          {status === 'error' && (
            <div className="flex items-start gap-2 text-sm text-expense bg-expense/10 rounded-lg p-3">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Botões pós-análise */}
          {(status === 'done' || status === 'error') && (
            <div className="flex items-center justify-between pt-1 border-t border-border-light dark:border-border">
              <button
                onClick={() => { setStatus('idle'); setText('') }}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                ← Escolher outro tipo
              </button>
              <Button
                variant="secondary"
                size="sm"
                icon={<RefreshCw size={14} />}
                onClick={() => handleAnalyze(analysisType)}
              >
                Regenerar
              </Button>
            </div>
          )}
        </div>
      )}

      <ApiKeyModal isOpen={keyModalOpen} onClose={() => setKeyModalOpen(false)} />
    </div>
  )
}
