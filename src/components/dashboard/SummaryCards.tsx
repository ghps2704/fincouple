import { TrendingUp, TrendingDown, PiggyBank, Percent } from 'lucide-react'
import { formatCurrency, formatPercent } from '../../lib/formatters'

interface SummaryCardsProps {
  totalIncome: number
  totalExpenses: number
  balance: number
  savingsRate: number
}

interface StatCard {
  label: string
  value: string
  icon: React.ReactNode
  colorClass: string
  bgClass: string
  trend?: string
  trendPositive?: boolean
}

export function SummaryCards({ totalIncome, totalExpenses, balance, savingsRate }: SummaryCardsProps) {
  const cards: StatCard[] = [
    {
      label: 'Renda Total',
      value: formatCurrency(totalIncome),
      icon: <TrendingUp size={20} />,
      colorClass: 'text-income',
      bgClass: 'bg-income/10 dark:bg-income/15',
    },
    {
      label: 'Total de Gastos',
      value: formatCurrency(totalExpenses),
      icon: <TrendingDown size={20} />,
      colorClass: 'text-expense',
      bgClass: 'bg-expense/10 dark:bg-expense/15',
      trend: totalIncome > 0 ? `${formatPercent((totalExpenses / totalIncome) * 100)} da renda` : undefined,
      trendPositive: totalExpenses <= totalIncome * 0.7,
    },
    {
      label: 'Saldo',
      value: formatCurrency(balance),
      icon: <PiggyBank size={20} />,
      colorClass: balance >= 0 ? 'text-savings' : 'text-expense',
      bgClass: balance >= 0 ? 'bg-savings/10 dark:bg-savings/15' : 'bg-expense/10 dark:bg-expense/15',
      trend: balance < 0 ? 'Gastos maiores que a renda!' : undefined,
      trendPositive: balance >= 0,
    },
    {
      label: 'Taxa de Poupança',
      value: formatPercent(Math.max(0, savingsRate)),
      icon: <Percent size={20} />,
      colorClass: savingsRate >= 20 ? 'text-income' : savingsRate >= 10 ? 'text-amber-500' : 'text-expense',
      bgClass: savingsRate >= 20 ? 'bg-income/10' : savingsRate >= 10 ? 'bg-amber-500/10' : 'bg-expense/10',
      trend: savingsRate >= 20 ? 'Excelente!' : savingsRate >= 10 ? 'Bom, tente aumentar' : 'Meta: acima de 20%',
      trendPositive: savingsRate >= 10,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white dark:bg-surface rounded-xl border border-border-light dark:border-border p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">
              {card.label}
            </span>
            <div className={`w-8 h-8 rounded-lg ${card.bgClass} flex items-center justify-center`}>
              <span className={card.colorClass}>{card.icon}</span>
            </div>
          </div>
          <p className={`text-xl font-bold ${card.colorClass}`}>{card.value}</p>
          {card.trend && (
            <p className={`text-[11px] mt-1 ${card.trendPositive ? 'text-slate-400' : 'text-expense'}`}>
              {card.trend}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
