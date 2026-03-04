import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import { MonthSummary } from '../../types'
import { formatCurrency, formatMonth } from '../../lib/formatters'
import { Card } from '../ui/Card'

interface SavingsTrendLineProps {
  data: MonthSummary[]
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
}) => {
  if (active && payload && payload.length) {
    const value = payload[0].value
    return (
      <div className="bg-white dark:bg-surface border border-border-light dark:border-border rounded-xl p-3 shadow-lg text-sm">
        <p className="text-slate-400 text-xs capitalize mb-1">
          {label ? formatMonth(label) : ''}
        </p>
        <p className={`font-bold ${value >= 0 ? 'text-savings' : 'text-expense'}`}>
          {formatCurrency(value)}
        </p>
        <p className="text-xs text-slate-400">{value >= 0 ? 'poupado' : 'déficit'}</p>
      </div>
    )
  }
  return null
}

export function SavingsTrendLine({ data }: SavingsTrendLineProps) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          Tendência de Poupança
        </h3>
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-savings" />
          Saldo mensal
        </div>
      </div>

      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2e2e42" vertical={false} />
          <XAxis
            dataKey="month"
            tickFormatter={(v: string) => v.slice(5)}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
            tick={{ fill: '#6b7280', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="4 4" strokeOpacity={0.5} />
          <Line
            type="monotone"
            dataKey="savings"
            stroke="#6366f1"
            strokeWidth={2.5}
            dot={{ fill: '#6366f1', r: 4, strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  )
}
