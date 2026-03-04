import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { MonthSummary } from '../../types'
import { formatCurrency, formatMonth } from '../../lib/formatters'
import { Card } from '../ui/Card'

interface MonthlyBarChartProps {
  data: MonthSummary[]
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean
  payload?: Array<{ name: string; value: number; fill: string }>
  label?: string
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-surface border border-border-light dark:border-border rounded-xl p-3 shadow-lg text-sm">
        <p className="font-semibold text-slate-700 dark:text-slate-200 capitalize mb-2">
          {label ? formatMonth(label) : ''}
        </p>
        {payload.map((p) => (
          <div key={p.name} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.fill }} />
              <span className="text-slate-400 text-xs">{p.name}</span>
            </div>
            <span className="font-semibold text-slate-700 dark:text-slate-200 text-xs">
              {formatCurrency(p.value)}
            </span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

export function MonthlyBarChart({ data }: MonthlyBarChartProps) {
  return (
    <Card className="flex flex-col">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4">
        Renda vs Gastos (6 meses)
      </h3>

      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} barCategoryGap="30%">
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
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(value) => (
              <span className="text-xs text-slate-500 dark:text-slate-400">{value}</span>
            )}
          />
          <Bar dataKey="totalIncome" name="Renda" fill="#10b981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="totalExpenses" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  )
}
