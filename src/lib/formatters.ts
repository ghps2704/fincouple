// Formata valor como moeda BRL
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

// Formata valor como porcentagem
export function formatPercent(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`
}

// Formata "YYYY-MM" como "Março 2026"
export function formatMonth(month: string): string {
  const [year, m] = month.split('-')
  const date = new Date(Number(year), Number(m) - 1, 1)
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
}

// Formata "YYYY-MM-DD" como "15/03/2026"
export function formatDate(date: string): string {
  const [year, month, day] = date.split('-')
  return `${day}/${month}/${year}`
}

// Retorna "YYYY-MM" do mês atual
export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7)
}

// Retorna "YYYY-MM" N meses a partir de uma base
export function addMonths(base: string, n: number): string {
  const [year, month] = base.split('-').map(Number)
  const date = new Date(year, month - 1 + n, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

// Retorna lista de "YYYY-MM" dos últimos N meses (incluindo o atual)
export function lastNMonths(n: number): string[] {
  const months: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return months
}

// Retorna número de meses entre hoje e uma data alvo
export function monthsUntil(targetDate: string): number {
  const now = new Date()
  const [year, month, day] = targetDate.split('-').map(Number)
  const target = new Date(year, month - 1, day)
  const diffMs = target.getTime() - now.getTime()
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24 * 30.44)))
}

// Abreviação de valor (ex: 1500 → "R$1,5k")
export function formatCompact(value: number): string {
  if (value >= 1_000_000) return `R$${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `R$${(value / 1_000).toFixed(1)}k`
  return formatCurrency(value)
}
